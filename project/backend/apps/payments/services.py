import logging
from datetime import datetime

import stripe
from django.conf import settings
from django.utils import timezone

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
            # 文字列を組み立てて settings から値を取得 (例: plan="basic" -> STRIPE_PRICE_ID_BASIC)
            setting_key = f"STRIPE_PRICE_ID_{plan.upper()}"
            price_id = getattr(settings, setting_key, None)

            if not price_id:
                logger.error(f"指定されたプラン '{plan}' の価格IDが見つかりません。")
                raise ValueError("無効なプランが選択されました。")

            session_params = {
                "payment_method_types": ["card"],
                "line_items": [
                    {
                        "price": price_id,  # ここでプランに応じたIDが入る
                        "quantity": user_count,
                    }
                ],
                "mode": "subscription",
                "success_url": settings.STRIPE_SUCCESS_URL,
                "cancel_url": settings.STRIPE_CANCEL_URL,
                "metadata": {"organization_id": str(organization.id)},
            }

            # 初回決済エラー回避
            if organization.stripe_customer_id:
                session_params["customer"] = organization.stripe_customer_id

            session = stripe.checkout.Session.create(**session_params)
            return session.url

        except stripe.error.StripeError as e:
            logger.error(f"Stripe Error: {e}")
            raise

    @staticmethod
    def sync_subscription_status(stripe_subscription_obj):
        """
        2. Webhookから届いたサブスク情報をDB(Organization)に同期する
        """
        # Metadata または CustomerID から組織を特定
        # (Session完了時はmetadata、更新時はcustomer_idで引くのが一般的)
        customer_id = stripe_subscription_obj.get("customer")

        try:
            org = Organization.objects.get(stripe_customer_id=customer_id)

            # Stripeのステータスをそのままモデルにマッピング
            org.subscription_status = stripe_subscription_obj.get("status")

            # UNIXタイムをDjangoのDateTimeField(UTC)に変換
            period_end_unix = stripe_subscription_obj.get("current_period_end")
            if period_end_unix:
                org.current_period_end = timezone.make_aware(
                    datetime.fromtimestamp(period_end_unix)
                )

            # 有効判定 (active または trialing なら利用可能とする)
            org.is_active = org.subscription_status in ["active", "trialing"]
            org.save()

            logger.info(f"Organization {org.name} status synced: {org.subscription_status}")
            return org

        except Organization.DoesNotExist:
            logger.error(f"Organization not found for Stripe Customer: {customer_id}")
            return None
