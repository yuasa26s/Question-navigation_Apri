import time

from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny  # 初期環境疎通確認用 認証なしを許可
from rest_framework.response import Response


@api_view(["POST"])
def generate_question_mock(request, pk):
    # 実際はここでDBからcontextを取得しますが、まずはモック
    print(f"DEBUG: RAG生成開始 (ID: {pk})")

    cache_key = f"question_gen_{pk}"
    cached_data = cache.get(cache_key)

    if cached_data:
        print("DEBUG: キャッシュから返却します")
        return Response(cached_data)

    # フロントのローディング動作確認用に2秒待機
    time.sleep(2)

    mock_data = {
        "id": str(pk),
        "user_id": 1,
        "knowledge_document_id": ["manual-uuid-001", "manual-uuid-002"],  # 1:N対応
        "problem_type": "procedure",
        "tried": "自分で実行した",
        "context": request.data.get("context", "環境構築のエラーについて"),
        "generated_reference": "【ナレッジ検索結果】Docker Composeの設定に不備がある可能性があります。",
        "generated_question": "環境構築のステップ3でエラーが出ました。0.0.0.0でバインドしていますが、他に確認すべき点はありますか？",
        "is_resolved": False,
        "status": "completed",
        "error_message": "NULL",
        "created_at": "2026-03-20T11:00:00Z",
        "updated_at": "2026-03-20T12:00:00Z",
    }

    # 60秒間キャッシュに保存
    cache.set(cache_key, mock_data, timeout=60)

    return Response(mock_data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])  # 疎通確認用に誰でもOKに
def get_question_mock(request, pk):
    """
    保存済みの質問を取得するモック (GET用)
    """
    print(f"DEBUG: 質問取得開始 (ID: {pk})")

    # 既存のモックと全く同じ構造のデータを返す
    mock_data = {
        "id": str(pk),
        "user_id": 1,
        "knowledge_document_id": ["manual-uuid-001", "manual-uuid-002"],
        "problem_type": "procedure",
        "tried": "自分で実行した",
        "context": "環境構築のエラーについて",
        "generated_reference": "【ナレッジ検索結果】Docker Composeの設定に不備がある可能性があります。",
        "generated_question": "環境構築のステップ3でエラーが出ました。0.0.0.0でバインドしていますが、他に確認すべき点はありますか？",
        "is_resolved": False,
        "status": "completed",
        "error_message": "NULL",
        "created_at": "2026-03-20T11:00:00Z",
        "updated_at": "2026-03-20T12:00:00Z",
    }

    return Response(mock_data, status=status.HTTP_200_OK)
