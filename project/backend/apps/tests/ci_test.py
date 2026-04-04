# ※注意：このファイルはCI（GitHub Actions）の疎通確認用です。
# 基本的なAPI構造が壊れていないかをチェックしているため、削除しないでください。
import pytest
from rest_framework import status
from django.contrib.auth.models import User
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_get_question_mock_ci():
    # 1. テスト用のユーザーを作成
    user = User.objects.create_user(username="testuser", password="password")

    # 2. 認証対応のクライアントを作成
    client = APIClient()
    client.force_authenticate(user=user)

    test_uuid = "550e8400-e29b-41d4-a716-446655440000"
    url = f"/api/questions/{test_uuid}/"

    response = client.get(url)

    assert response.status_code == status.HTTP_200_OK
    assert response.data["status"] == "completed"
