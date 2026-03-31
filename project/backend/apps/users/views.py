import json

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.http import require_GET, require_POST
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from rest_framework.decorators import api_view
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.tokens import RefreshToken


# 1. ユーザー情報取得 (JWT用)
class UserMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        profile = user.profile
        org = profile.organization

        return Response(
            {
                "id": user.id,
                "email": user.email,
                "profile": {
                    "role": profile.role,
                    "organization": {
                        "id": str(org.id),
                        "name": org.name,
                        "plan": org.plan,
                        "status": org.subscription_status,
                        "current_period_end": (
                            org.current_period_end.isoformat() if org.current_period_end else None
                        ),
                    },
                },
            }
        )


# 2. ログイン (JWT発行用)
@swagger_auto_schema(
    method="post",
    request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        required=["email", "password"],
        properties={
            "email": openapi.Schema(type=openapi.TYPE_STRING, example="manager@example.com"),
            "password": openapi.Schema(type=openapi.TYPE_STRING, example="password2511c"),
        },
    ),
    responses={200: "Successfully logged in."},
)
@api_view(["POST"])
@require_POST
def login_view(request):
    try:
        body = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"detail": "Invalid JSON"}, status=400)

    email = body.get("email", "").strip()
    password = body.get("password")

    # ユーザー検索（メールアドレス）
    user_obj = User.objects.filter(email__iexact=email).first()
    if not user_obj:
        return JsonResponse({"detail": "Invalid credentials"}, status=401)

    # パスワード認証
    user = authenticate(request, username=user_obj.username, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid credentials"}, status=401)

    # --- トークン生成 ---
    refresh = RefreshToken.for_user(user)

    response = JsonResponse({"detail": "Successfully logged in."}, status=200)

    # --- settings.py の SIMPLE_JWT 設定を参照して Cookie を焼く ---

    # 1. Access Token (短命)
    response.set_cookie(
        key=settings.SIMPLE_JWT["AUTH_COOKIE"],  # "access_token"
        value=str(refresh.access_token),
        httponly=settings.SIMPLE_JWT["AUTH_COOKIE_HTTPONLY"],  # True
        secure=not settings.DEBUG,
        samesite=settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"],  # "Lax"
        max_age=int(
            settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds()
        ),  # 開発時：10時間を秒に変換
    )

    # 2. Refresh Token (長命)
    response.set_cookie(
        key="refresh_token",
        value=str(refresh),
        httponly=settings.SIMPLE_JWT["AUTH_COOKIE_HTTPONLY"],
        secure=not settings.DEBUG,
        samesite=settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"],
        max_age=int(
            settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()
        ),  # 開発時：48時間を秒に変換
    )

    # CSRF対策
    get_token(request)

    return response


# 3. ログアウト
@swagger_auto_schema(
    method="POST",
    operation_description="ログアウト処理を行い、クッキー（access/refresh）を削除します。",
    request_body=None,
    responses={
        200: openapi.Response(
            description="成功",
            examples={"application/json": {"detail": "Successfully logged out."}},
        )
    },
)
@api_view(["POST"])
@require_POST
def logout_view(request):
    response = JsonResponse({"detail": "Successfully logged out."}, status=200)
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    response.delete_cookie("csrftoken")
    return response


@swagger_auto_schema(
    method="get",
    operation_description="CSRFトークンを取得し、クッキーにセットします。",
    responses={
        200: openapi.Response(
            description="CSRFトークンの取得に成功しました。",
            examples={"application/json": {"csrfToken": "abc123xyz..."}},
        )
    },
)
@api_view(["GET"])
@require_GET
def csrf_token_view(request):
    # これが @ensure_csrf_cookie と同じ役割（Cookieをセット）をしつつ、
    # かつ変数としてトークンを取得
    token = get_token(request)

    # フロントエンドが「Cookieから取る」のも「JSONから取る」のも
    # 両方選べる
    return JsonResponse({"csrfToken": token})


class CustomTokenRefreshView(APIView):
    permission_classes = []

    def post(self, request):
        # 1. クッキーからリフレッシュトークンを取り出す
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return JsonResponse({"detail": "Refresh token not found."}, status=401)

        try:
            # 2. 新しいトークンを生成
            refresh = RefreshToken(refresh_token)

            response = JsonResponse({"detail": "Token refreshed successfully."}, status=200)

            # 3. 新しいアクセストークンをクッキーにセット
            response.set_cookie(
                key=settings.SIMPLE_JWT["AUTH_COOKIE"],
                value=str(refresh.access_token),
                httponly=settings.SIMPLE_JWT["AUTH_COOKIE_HTTPONLY"],
                secure=not settings.DEBUG,
                samesite=settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"],
                max_age=int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds()),
            )

            # (拡張) リフレッシュトークンも新しくしたい場合はここでも set_cookie する

            return response
        except (TokenError, InvalidToken):
            return JsonResponse({"detail": "Invalid or expired token."}, status=401)
