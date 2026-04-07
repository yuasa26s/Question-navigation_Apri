# --- ここから新規追記 (Import) ---
import json
import logging

import stripe
from django.conf import settings
from drf_yasg.utils import swagger_auto_schema

# --- ここまで新規追記 ---
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.organizations.models import Organization

from .serializers import StripeCheckoutSerializer
from .services import StripeService

stripe.api_key = settings.STRIPE_SECRET_KEY
logger = logging.getLogger(__name__)

# --- ここから新規追記 (Checkout用) ---


class CreateCheckoutSessionView(APIView):
    permission_classes = [IsAuthenticated]

    @swagger_auto_schema(
        responses={200: StripeCheckoutSerializer()},
        operation_description="Stripeの決済セッションを作成し、決済画面のURLを返却します。",
    )
    def post(self, request):
        """
        Stripeの決済画面URLを発行するエンドポイント
        """
        # 1. 現在のユーザーに紐づく Organization を取得
        org = request.user.profile.organization

        # 2. 組織内のアクティブユーザー数をカウント
        user_count = org.profiles.filter(user__is_active=True).count()

        try:
            url = StripeService.create_checkout_session(org, user_count, org.plan)
            return Response({"url": url}, status=status.HTTP_200_OK)
        # Stripe固有のエラー（カード拒否や設定ミスなど）
        except stripe.error.StripeError as e:
            logger.error(f"Stripe API Error: {e}")
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

        # それ以外の予期せぬエラー（DBエラーやバグ）
        except Exception:
            logger.exception("Unexpected error in CreateCheckoutSessionView")
            return Response(
                {"error": "Internal server error occurred."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


# --- ここまで新規追記 ---


class StripeWebhookView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    @swagger_auto_schema(responses={200: "OK"})
    def post(self, request, *args, **kwargs):
        # 1. 生存確認用ログ
        logger.info("Stripe Webhook received: Starting processing...")

        try:
            event_data = json.loads(request.body)
            data_obj = event_data["data"]["object"]
            event_type = event_data.get("type", "")

            if event_type == "checkout.session.completed":
                # 1. checkout.session.completed 時は metadata['organization_id'] から組織を特定する
                org_id = data_obj.get("metadata", {}).get("organization_id")
                if org_id:
                    try:
                        org = Organization.objects.get(id=org_id)
                        # stripe_customer_id が未設定なら保存しておく（以降のWebhookで使う）
                        if not org.stripe_customer_id and data_obj.get("customer"):
                            org.stripe_customer_id = data_obj["customer"]
                            org.save()
                    except Organization.DoesNotExist:
                        logger.error(f"Organization not found: {org_id}")
            else:
                # 2. それ以降の更新イベント時は data_obj['customer'] (StripeID) から組織を特定する
                # 3. StripeService.sync_subscription_status(data_obj) を呼んでDB更新
                result = StripeService.sync_subscription_status(data_obj)
                # 注: 組織が見つからない（Noneが返る）場合でも、400系ではなく200 OKを返却すること。
                # (Stripeからの再送ループを防ぎつつ、内部ログでエラーを追跡するため)
                if result is None:
                    logger.warning("sync_subscription_status: organization not found, skipping.")

        except Exception:
            logger.exception("Unexpected error in StripeWebhookView")

        return Response({"status": "success"}, status=status.HTTP_200_OK)
