import uuid

from django.db import models


class Organization(models.Model):
    # プランの選択肢
    PLAN_CHOICES = [
        ("trial", "無料トライアル"),
        ("basic", "基本プラン"),
        ("premium", "プレミアムプラン"),
    ]

    # Stripeの公式ステータスに準拠した選択肢
    STATUS_CHOICES = [
        ("active", "有効"),
        ("past_due", "支払い遅延"),
        ("canceled", "解約"),
        ("incomplete", "未完了"),  # 初回決済がまだ終わっていない
        ("trialing", "試用期間中"),  # トライアル中
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, verbose_name="組織名")

    plan = models.CharField(max_length=50, choices=PLAN_CHOICES, default="trial")

    # Stripe IDは文字列(cus_...)なのでCharField / blank=True（Django管理画面用）を追加
    stripe_customer_id = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        unique=True,  # 他の組織と同じIDにならないよう保護
    )

    subscription_status = models.CharField(max_length=50, choices=STATUS_CHOICES, default="active")

    # 次回決済日：Stripeからデータが来るまではNULL
    current_period_end = models.DateTimeField(null=True, blank=True)

    # 利用可否：最初はFalseで、決済完了後にTrueにする運用
    is_active = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
