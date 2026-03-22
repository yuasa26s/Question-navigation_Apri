import uuid

from django.contrib.auth.models import User
from django.db import models

from apps.organizations.models import Organization
from apps.rag.models import KnowledgeDocument


class Question(models.Model):
    # 詰まりの種類（problem_type）の選択肢
    PROBLEM_TYPE_CHOICES = [
        ("terminology", "用語"),
        ("procedure", "手順"),
        ("error", "エラー"),
        ("prerequisite", "前提知識"),
        ("understanding", "状況理解不足"),
        ("unclassified", "分類できない"),
    ]

    # ステータスの選択肢
    STATUS_CHOICES = [
        ("draft", "入力済"),
        ("processing", "生成中"),
        ("completed", "成功"),
        ("failed", "失敗"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="questions")
    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="questions"
    )

    # RAG分析に使用したドキュメント（多対多）
    knowledge_documents = models.ManyToManyField(
        KnowledgeDocument, blank=True, related_name="questions"
    )

    # 入力データ
    problem_type = models.CharField(
        max_length=50, choices=PROBLEM_TYPE_CHOICES, default="unclassified"
    )
    tried = models.TextField(null=True, blank=True, verbose_name="試したこと")
    context = models.TextField(verbose_name="相談内容")

    # 生成データ
    generated_reference = models.TextField(null=True, blank=True, verbose_name="関連情報まとめ")
    generated_question = models.TextField(null=True, blank=True, verbose_name="最終質問文")

    # 状態管理
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")

    # エラー管理：ここは「自由記述」で生のログを保存
    error_message = models.TextField(null=True, blank=True, verbose_name="失敗理由")

    is_resolved = models.BooleanField(default=False, verbose_name="解決フラグ")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Question {self.id} ({self.status})"

    class Meta:
        ordering = ["-created_at"]
