# --- ここから新規追記 (Import) ---
import logging

import stripe
from django.conf import settings
from drf_yasg.utils import swagger_auto_schema

# --- ここまで新規追記 ---
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import StripeCheckoutSerializer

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
        # TODO: 1. 現在のユーザーに紐づく Organization を取得
        # TODO: 2. 組織内のアクティブユーザー数をカウント

        try:
            # TODO: 上記で取得した org と user_count を使って
            # StripeService.create_checkout_session(org, user_count) を呼び出し、
            # 返ってきた URL をフロントエンドに返却する
            return Response({"url": "IMPLEMENT_ME_WITH_SERVICE"}, status=status.HTTP_200_OK)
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

        # TODO: StripeService.sync_subscription_status を呼ぶロジック

        # TODO: 本番運用ではここに「Stripe署名検証」を追加する
        # payload = request.body
        # sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')

        # 2. ロジックの呼び出し口
        # event_data = json.loads(request.body)
        # data_obj = event_data['data']['object']

        # 1. checkout.session.completed 時は metadata['organization_id'] から組織を特定する
        # 2. それ以降の更新イベント時は data_obj['customer'] (StripeID) から組織を特定する
        # 3. 最後に StripeService.sync_subscription_status(data_obj) を呼んでDB更新
        # TODO: 3での戻り値の確認
        # 注: 組織が見つからない（Noneが返る）場合でも、400系ではなく200 OKを返却すること。
        # (Stripeからの再送ループを防ぎつつ、内部ログでエラーを追跡するため)

        # 疎通確認が取れているこのレスポンスを維持

        return Response({"status": "success"}, status=status.HTTP_200_OK)
