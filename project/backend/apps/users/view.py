import json
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.conf import settings
from django.middleware.csrf import get_token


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
@require_POST
def login_view(request):
    try:
        body = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"detail": "Invalid JSON"}, status=400)

    email = body.get("email", "").strip()
    password = body.get("password")

    # ユーザー検索（メールアドレスで）
    user_obj = User.objects.filter(email__iexact=email).first()
    if not user_obj:
        return JsonResponse({"detail": "Invalid credentials"}, status=401)

    # パスワード認証
    user = authenticate(request, username=user_obj.username, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid credentials"}, status=401)

    # --- ここからがJWT & Cookie処理 ---

    # 1. トークン生成
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)

    # 2. レスポンスオブジェクトの作成
    response = JsonResponse({"detail": "Successfully logged in."}, status=200)

    # 3. HttpOnly Cookieをセット
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=not settings.DEBUG,  # TODO:本番時変更
        samesite="Lax",
    )

    # 4. CSRFトークンの準備（Cookie: csrftoken をセットする）
    get_token(request)

    return response


# 3. ログアウト
@require_POST
def logout_view(request):
    response = JsonResponse({"detail": "Successfully logged out."}, status=200)
    # クッキーを削除
    response.delete_cookie("access_token")
    return response
