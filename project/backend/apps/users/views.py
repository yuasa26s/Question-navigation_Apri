import logging

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.middleware.csrf import get_token
from drf_yasg import openapi
from drf_yasg.utils import swagger_auto_schema
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .utils import set_auth_cookie

logger = logging.getLogger(__name__)


# 1. ユーザー情報取得 (JWT用)
class UserMeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        # getattrで安全に取得（500エラーを確実に防ぐ）
        profile = getattr(user, "profile", None)
        org = getattr(profile, "organization", None) if profile else None

        # セキュリティに配慮した一括チェック
        if not profile or not org:
            # どちらが欠けていても「ユーザー設定が不完全です」とだけ返す
            return Response(
                {"detail": "User configuration is incomplete."}, status=status.HTTP_404_NOT_FOUND
            )

        is_admin = profile.role == "admin"
        billing_data = org.get_billing_summary() if is_admin else None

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
                        "active_user_count": (
                            billing_data["active_user_count"] if is_admin else None
                        ),
                        "total_amount": billing_data["total_amount"] if is_admin else None,
                        "unit_price": billing_data["unit_price"] if is_admin else None,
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
@permission_classes([AllowAny])
def login_view(request):
    # @api_view(["POST"]) JSONが壊れていたら、この関数が動く前にDRFが自動で 400 エラーを返す
    email = request.data.get("email", "").strip()
    password = request.data.get("password")

    # ユーザー検索（メールアドレス）
    user_obj = User.objects.filter(email__iexact=email).first()
    if not user_obj:
        return JsonResponse({"detail": "Invalid credentials"}, status=401)

    # パスワード認証
    user = authenticate(request, username=user_obj.username, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid credentials"}, status=401)

    # --- プロファイルと組織の存在チェック ---
    profile = getattr(user, "profile", None)
    # organization が profile に紐付いているかも同時に確認
    org = getattr(profile, "organization", None) if profile else None

    if not profile or not org:
        # データ不整合
        logger.error(f"Data inconsistency: User {user.email} has no profile or organization.")
        return JsonResponse(
            {"detail": "User configuration is incomplete. Please contact support."},
            status=400,  # MVP構成では403は返さない
        )

    # ここまで来れば安全にアクセス可能
    role = profile.role
    org_name = org.name

    # --- トークン生成 ---
    refresh = RefreshToken.for_user(user)

    refresh["role"] = role  # リフレッシュトークンにも入れる場合
    refresh.access_token["role"] = role  # アクセストークンに role を注入

    response = JsonResponse(
        {
            "detail": "Successfully logged in.",
            "id": user.id,
            "email": user.email,
            "role": role,
            "organization_name": org_name,
        },
        status=200,
    )

    # 共通関数でクッキーをセット（DRY原則の適用）
    set_auth_cookie(response, refresh.access_token, is_refresh=False)
    set_auth_cookie(response, refresh, is_refresh=True)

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
@permission_classes([IsAuthenticated])
def logout_view(request):
    response = JsonResponse({"detail": "Successfully logged out."}, status=200)
    response.delete_cookie("access_token", samesite="Lax")
    response.delete_cookie("refresh_token", samesite="Lax")
    response.delete_cookie("csrftoken", samesite="Lax")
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
@permission_classes([AllowAny])
def csrf_token_view(request):
    # これが @ensure_csrf_cookie と同じ役割（Cookieをセット）をしつつ、
    # かつ変数としてトークンを取得
    token = get_token(request)

    # フロントエンドが「Cookieから取る」のも「JSONから取る」のも
    # 両方選べる
    return JsonResponse({"csrfToken": token})


class CustomTokenRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        # 1. クッキーからリフレッシュトークンを取り出す
        refresh_token = request.COOKIES.get("refresh_token")
        if not refresh_token:
            return JsonResponse({"detail": "Refresh token not found."}, status=401)

        try:
            # 2. 新しいトークンを生成
            refresh = RefreshToken(refresh_token)

            response = JsonResponse({"detail": "Token refreshed successfully."}, status=200)

            # 共通関数でアクセストークンのみ更新
            set_auth_cookie(response, refresh.access_token, is_refresh=False)

            return response
        except (TokenError, InvalidToken):
            return JsonResponse({"detail": "Invalid or expired token."}, status=401)
