import json
import logging

import stripe
from drf_yasg.utils import swagger_auto_schema
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import StripeCheckoutSerializer
from .services import StripeService

logger = logging.getLogger(__name__)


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
        billing_summary = org.get_billing_summary()
        user_count = billing_summary["active_user_count"]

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

            # サービス層へロジックを委譲
            StripeService.handle_webhook(event_type, data_obj)

        except json.JSONDecodeError:
            logger.error("Failed to decode webhook JSON")
        except Exception:
            # 注: 内部で例外が発生しても、Stripeからの再送ループを防ぐために 200 OK を返却します。
            # (ログは出力されるので、エラーの追跡は可能です)
            logger.exception("Unexpected error during webhook delegation")

        # Stripeへのレスポンスは常に 200 OK
        return Response({"status": "success"}, status=status.HTTP_200_OK)
