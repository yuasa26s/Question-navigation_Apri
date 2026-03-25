from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView


class StripeWebhookView(APIView):
    def post(self, request, *args, **kwargs):
        # 今は中身を解析せず、単に「届いたよ」と200を返すだけ
        print("🚀 Webhook received!")
        return Response({"status": "success"}, status=status.HTTP_200_OK)
