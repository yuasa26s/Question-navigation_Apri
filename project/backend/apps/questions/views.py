import time

from django.conf import settings
from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
)  # 初期環境疎通確認用 認証なしを許可
from rest_framework.response import Response

from .models import Question

# 開発初期安全策：settingsに値がなくても False（認証あり）として動くようにする
is_debug_allow = getattr(settings, "DEBUG_ALLOW_ANY", False)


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
@permission_classes(
    [AllowAny] if getattr(settings, "DEBUG_ALLOW_ANY", False) else [IsAuthenticated]
)
def get_question_mock(request, pk):
    """
    実データ優先、なければモックを返す疎通確認用
    """
    print(f"DEBUG: 取得リクエスト ID: {pk}")

    # 1. まずはDBから本物のデータを探してみる
    # UUIDの形式エラーで落ちないように filter().first() を使用
    instance = Question.objects.filter(id=pk).first()

    if instance:
        print("DEBUG: DBから実データを返却します")
        return Response(
            {
                "id": str(instance.id),
                "user_id": getattr(instance, "user_id", 1),
                "knowledge_document_id": ["seed-data-001"],
                "problem_type": instance.problem_type,
                "tried": getattr(instance, "tried", "自分で実行した"),
                "context": instance.context,
                "generated_reference": getattr(
                    instance, "generated_reference", "DBから取得した参照資料"
                ),
                "generated_question": instance.generated_question,
                "is_resolved": getattr(instance, "is_resolved", False),
                "status": instance.status,
                "error_message": "NULL",
                "created_at": (
                    instance.created_at.isoformat()
                    if hasattr(instance, "created_at")
                    else "2026-03-20T11:00:00Z"
                ),
                "updated_at": (
                    instance.updated_at.isoformat()
                    if hasattr(instance, "updated_at")
                    else "2026-03-20T12:00:00Z"
                ),
            },
            status=status.HTTP_200_OK,
        )

    # 2. DBにない場合は、救済措置として「モック」を返す
    print("DEBUG: DBにデータがないため、モックを返却します")
    mock_data = {
        "id": str(pk),
        "user_id": 1,
        "knowledge_document_id": ["manual-uuid-001", "manual-uuid-002"],
        "problem_type": "procedure",
        "tried": "自分で実行した",
        "context": f"【モック表示中】ID: {pk}",
        "generated_reference": "【システム診断】API疎通は正常ですが、DB内に該当IDのレコードが見つかりません。seed.py の実行状況や、UUIDが正しいか確認してください。",
        "generated_question": "疎通テストに成功しました！このメッセージが見えているなら、フロントとバックの連携は完璧です。次はDBから本物のデータを取れるか試してみましょう。",
        "is_resolved": False,
        "status": "completed",
        "error_message": "NULL",
        "created_at": "2026-03-23T10:00:00Z",
        "updated_at": "2026-03-23T10:00:00Z",
    }

    return Response(mock_data, status=status.HTTP_200_OK)
