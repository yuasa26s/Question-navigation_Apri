from django.contrib import admin
from django.urls import include, path, re_path  # includeを追加
from drf_yasg import openapi
from drf_yasg.views import get_schema_view
from rest_framework import permissions

# Swagger設定
schema_view = get_schema_view(
    openapi.Info(
        title="TEAM-C API",
        default_version="v1",
        description="TEAM-C APIドキュメント RAG生成、質問管理、決済機能を提供します。",
    ),
    public=True,
    permission_classes=[permissions.AllowAny],
)

urlpatterns = [
    # Swagger / ReDoc
    re_path(
        r"^swagger(?P<format>\.json|\.yaml)$",
        schema_view.without_ui(cache_timeout=0),
        name="schema-json",
    ),
    path(
        "swagger/",
        schema_view.with_ui("swagger", cache_timeout=0),
        name="schema-swagger-ui",
    ),
    path("redoc/", schema_view.with_ui("redoc", cache_timeout=0), name="schema-redoc"),
    # Admin
    path("admin/", admin.site.urls),
    # API - 各アプリのurls.pyを読み込む
    # 今後、authやpaymentsが増えた際もここに追加するだけでOK フローに合わせた順
    path("api/auth/", include("apps.users.urls")),
    path("api/questions/", include("apps.questions.urls")),
    path("api/payments/", include("apps.payments.urls")),
]
