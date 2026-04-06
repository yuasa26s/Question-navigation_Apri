from django.urls import path

from .views import (
    generate_question,
    list_and_create_questions,
    manage_question,
    refine_question,
    resolve_question,
    update_question,
)

urlpatterns = [
    # GET  /api/questions/      → 一覧取得
    # POST /api/questions/      → 新規作成
    path("", list_and_create_questions, name="question-list-create"),

    # GET    /api/questions/{id}/ → 詳細取得
    # DELETE /api/questions/{id}/ → 削除
    path("<uuid:pk>/", manage_question, name="question-detail-delete"),

    # PATCH /api/questions/{id}/update/   → 更新
    path("<uuid:pk>/update/", update_question, name="question-update"),

    # POST  /api/questions/{id}/generate/ → 質問生成
    # POST  /api/questions/{id}/refine/   → 文体調整
    # PATCH /api/questions/{id}/resolve/  → 解決フラグ更新
    path("<uuid:pk>/generate/", generate_question, name="question-generate"),
    path("<uuid:pk>/refine/", refine_question, name="question-refine"),
    path("<uuid:pk>/resolve/", resolve_question, name="question-resolve"),
]
