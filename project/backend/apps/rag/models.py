import uuid

from django.contrib.auth.models import User
from django.db import models
from pgvector.django import VectorField

from apps.organizations.models import Organization


class KnowledgeDocument(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # 作成者：退職（User削除）後もナレッジを残すため SET_NULL
    user = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="documents"
    )

    # 組織：組織自体が消えたらナレッジも消える CASCADE
    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="documents"
    )

    title = models.CharField(max_length=255, verbose_name="ドキュメントタイトル")
    content = models.TextField(verbose_name="ナレッジ本文")

    # pgvector: dimensionsは使用するモデル（multilingual-e5-baseなら768）に合わせる
    embedding = VectorField(dimensions=768, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

    class Meta:
        verbose_name = "ナレッジドキュメント"
