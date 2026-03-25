from django.contrib import admin

from .models import Question


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    # 一覧画面に表示するカラム
    list_display = ("id", "user", "status", "is_resolved", "created_at")
    # フィルター機能を追加
    list_filter = ("status", "is_resolved", "problem_type")
    # 検索窓を追加
    search_fields = ("context", "generated_question")
