import uuid

from django.contrib.auth.models import User
from django.db import models

from apps.organizations.models import Organization


class UserProfile(models.Model):
    # 役割の選択肢
    ROLE_CHOICES = [
        ("admin", "管理者"),
        ("member", "メンバー"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Django標準Userとの1対1紐付け
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")

    # 所属組織
    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="profiles"
    )

    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default="member")

    # 部署・役職（必須に設定）
    department = models.CharField(max_length=100, verbose_name="部署・役職")

    # 入社日（NULL許可）
    joined_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} ({self.organization.name})"
