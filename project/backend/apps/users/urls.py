from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import csrf_token_view, login_view, logout_view, UserMeView

urlpatterns = [
    # ログイン・ログアウト（Cookie & email認証対応）
    path("login/", login_view, name="login"),
    path("logout/", logout_view, name="logout"),
    # ユーザー情報（ログイン後の遷移先判定に使用）
    path("me/", UserMeView.as_view(), name="me"),
    # トークンの有効期限が切れた時用
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # CSRF取得用
    path("csrf/", csrf_token_view, name="csrf"),
]
