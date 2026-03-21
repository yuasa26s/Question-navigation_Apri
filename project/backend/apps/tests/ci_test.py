import pytest
from rest_framework import status


@pytest.mark.django_db
def test_get_question_mock_ci(client):
    test_uuid = "550e8400-e29b-41d4-a716-446655440000"
    url = f"/api/questions/{test_uuid}/"

    response = client.get(url)

    assert response.status_code == status.HTTP_200_OK
    assert response.data["status"] == "completed"
