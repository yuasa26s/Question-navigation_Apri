# ※注意：このファイルはCI（GitHub Actions）の疎通確認用です。
# 基本的なAPI構造が壊れていないかをチェックしているため、削除しないでください。
import pytest
from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APIClient

from apps.organizations.models import Organization
from apps.questions.models import Question
from apps.users.models import UserProfile


@pytest.mark.django_db
def test_get_question_ci():
    # 1. 組織を作成
    org = Organization.objects.create(
        name="テスト組織",
        plan="trial",
        subscription_status="active",
        is_active=True,
    )

    # 2. テスト用ユーザーを作成
    user = User.objects.create_user(username="testuser", password="password")

    # 3. プロフィールを作成
    UserProfile.objects.create(
        user=user,
        organization=org,
        role="member",
        department="開発部",
    )

    # 4. 質問を作成
    question = Question.objects.create(
        user=user,
        organization=org,
        problem_type="error",
        context="テスト用の質問です。テストのため。",
        status="draft",
    )

    # 5. 認証クライアントを作成
    client = APIClient()
    client.force_authenticate(user=user)

    # 6. GET /api/questions/{id}/ を叩く
    url = f"/api/questions/{question.id}/"
    response = client.get(url)

    assert response.status_code == status.HTTP_200_OK
    assert response.data["status"] == "draft"
