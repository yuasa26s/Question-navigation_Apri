import logging
from datetime import datetime
from datetime import timezone as dt_tz

import stripe
from django.conf import settings

from apps.organizations.models import Organization

logger = logging.getLogger(__name__)
stripe.api_key = settings.STRIPE_SECRET_KEY


class StripeService:
    """
    Stripe連携の核となるロジックを集約。
    このメソッドをViewから呼び出す。
    """

    @staticmethod
    def create_checkout_session(organization: Organization, user_count: int, plan: str):
        """
        plan: "trial", "basic", "premium" のいずれかが届く
        """
        try:
            setting_key = f"STRIPE_PRICE_ID_{plan.upper()}"
            price_id = getattr(settings, setting_key, None)
            if not price_id:
                raise ValueError(f"Plan ID not found for {plan}")

            session_params = {
                "payment_method_types": ["card"],
                "line_items": [{"price": price_id, "quantity": user_count}],
                "mode": "subscription",
                "success_url": settings.STRIPE_SUCCESS_URL,
                "cancel_url": settings.STRIPE_CANCEL_URL,
                "metadata": {"organization_id": str(organization.id)},
            }
            if organization.stripe_customer_id:
                session_params["customer"] = organization.stripe_customer_id

            session = stripe.checkout.Session.create(**session_params)
            return session.url
        except stripe.error.StripeError as e:
            logger.error(f"Stripe Error: {e}")
            raise

    @staticmethod
    def handle_webhook(event_type, data_obj):
        """
        Viewからの唯一の窓口。検証結果に基づき、
        Session完了時とSub更新時の『データの違い』をここで吸収する。
        """
        # 1. 初回決済完了 (checkout.session.completed)
        if event_type == "checkout.session.completed":
            org_id = data_obj.get("metadata", {}).get("organization_id")
            customer_id = data_obj.get("customer")
            sub_id = data_obj.get("subscription")

            if org_id:
                try:
                    # 存在しないIDの場合に例外が飛ぶのを防ぐ
                    org = Organization.objects.get(id=org_id)
                    if customer_id:
                        org.stripe_customer_id = customer_id
                        org.save()
                except Organization.DoesNotExist:
                    # ログを詳細に出すことで、トラブルシューティングを容易にする
                    logger.error(f"Organization not found for checkout session: {org_id}")
                    # ここで処理を中断し、これ以上の不整合を防ぐ
                    return None

            # 【検証結果の反映】Sessionオブジェクトはデータが薄いため、Sub IDで再取得して同期
            if sub_id:
                subscription = stripe.Subscription.retrieve(sub_id)
                return StripeService.sync_subscription_status(subscription)

        # 2. サブスク更新・削除
        if event_type in ["customer.subscription.updated", "customer.subscription.deleted"]:
            return StripeService.sync_subscription_status(data_obj)

        return None

    @staticmethod
    def sync_subscription_status(subscription_obj):
        """
        Webhookから届いたサブスク情報をDB(Organization)に同期する
        """
        customer_id = subscription_obj.get("customer")
        try:
            org = Organization.objects.get(stripe_customer_id=customer_id)

            # 【検証結果の反映】Price IDからプラン名を逆引きして同期
            items = subscription_obj.get("items", {}).get("data", [])
            if items:
                price_id = items[0].get("price", {}).get("id")
                # settingsから逆引き（すでに定義済みの変数を活用）
                if price_id == settings.STRIPE_PRICE_ID_PREMIUM:
                    org.plan = "premium"
                elif price_id == settings.STRIPE_PRICE_ID_BASIC:
                    org.plan = "basic"
                elif price_id == settings.STRIPE_PRICE_ID_TRIAL:
                    org.plan = "trial"

            # ステータス・期限の同期
            org.subscription_status = subscription_obj.get("status")
            org.is_active = org.subscription_status in ["active", "trialing"]

            period_end_unix = subscription_obj.get("current_period_end")
            if period_end_unix:
                org.current_period_end = datetime.fromtimestamp(period_end_unix, tz=dt_tz.utc)

            org.save()
            logger.info(
                f"Sync complete for {org.name}: Plan={org.plan}, Status={org.subscription_status}"
            )
            return org

        except Organization.DoesNotExist:
            logger.error(f"Organization not found for Stripe Customer: {customer_id}")
            return None
