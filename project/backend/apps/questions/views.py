from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.users.models import UserProfile

from .models import Question
from .serializers import (
    QuestionCreateSerializer,
    QuestionRefineSerializer,
    QuestionResolveSerializer,
    QuestionSerializer,
    QuestionUpdateSerializer,
)
from .utils import get_question_or_404  # 共通関数をインポート


# ----------------------------------------------------------------
# GET /questions  /  POST /questions
# ----------------------------------------------------------------
@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def list_and_create_questions(request):
    """
    GET  /api/questions/ → 質問一覧取得
    POST /api/questions/ → 質問新規作成
    """
    try:
        profile = request.user.profile
        organization = profile.organization
        role = profile.role
    except UserProfile.DoesNotExist:
        return Response(
            {"detail": "プロフィール情報が取得できませんでした。"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if request.method == "GET":
        # 仕様⑤：Adminは全件、Memberは本人分のみ
        if role == "admin":
            questions = Question.objects.filter(organization=organization)
        else:
            questions = Question.objects.filter(user=request.user)

        return Response(
            QuestionSerializer(questions, many=True).data,
            status=status.HTTP_200_OK,
        )

    elif request.method == "POST":
        serializer = QuestionCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        question = serializer.save(
            user=request.user,
            organization=organization,
            status="draft",
        )
        return Response(
            QuestionSerializer(question).data,
            status=status.HTTP_201_CREATED,
        )


# ----------------------------------------------------------------
# GET /questions/{id}  /  DELETE /questions/{id}
# ----------------------------------------------------------------
@api_view(["GET", "DELETE", "PATCH"])  # PATCH追加
@permission_classes([IsAuthenticated])
def manage_question(request, pk):
    """
    GET    /api/questions/{id}/ → 詳細取得
    DELETE /api/questions/{id}/ → 削除
    PATCH  /api/questions/{id}/ → 更新 (統合)
    """
    # 共通関数により権限外アクセスは自動で404
    question = get_question_or_404(pk, request.user)

    if request.method == "GET":
        return Response(
            QuestionSerializer(question).data,
            status=status.HTTP_200_OK,
        )

    elif request.method == "DELETE":
        question.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    elif request.method == "PATCH":  # PATCHメソッドのハンドリングをここに集約
        return update_question(request, pk)


# ----------------------------------------------------------------
# PATCH 処理の実装ロジック (manage_questionから呼び出される)
# ----------------------------------------------------------------
# 個別の @api_view デコレータは削除（統合したため）
def update_question(request, pk):
    """
    質問を更新する実ロジック
    """
    # question は manage_question 側で取得済みですが、
    # 関数の独立性を保つため、または既存ロジック維持のため再度取得、
    # あるいは引数で渡す形になりますが、ここでは既存ロジックを尊重します。
    question = get_question_or_404(pk, request.user)

    if question.status == "processing":
        return Response(
            {"detail": "現在生成中のため変更できません。", "code": "invalid_status"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if question.status == "completed":
        return Response(
            {
                "detail": "生成済みの質問は編集できません。編集する場合は draft に戻してください。",
                "code": "invalid_status",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = QuestionUpdateSerializer(question, data=request.data, partial=True)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    question = serializer.save()
    return Response(QuestionSerializer(question).data, status=status.HTTP_200_OK)


# ----------------------------------------------------------------
# POST /questions/{id}/generate
# ----------------------------------------------------------------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def generate_question(request, pk):
    """
    RAG を使って質問を生成する
    """
    question = get_question_or_404(pk, request.user)

    if question.status in ["processing", "completed"]:
        return Response(
            {"detail": "現在生成中、または生成済みのリソースです。", "code": "invalid_status"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    question.status = "processing"
    question.save(update_fields=["status"])

    try:
        from apps.rag.logic.rag_service import (
            generate_question_text,
            search_relevant_documents,
        )

        reference_docs = search_relevant_documents(
            context=question.context,
            problem_type=question.problem_type,
            organization=question.organization,
        )

        result = generate_question_text(
            user_input={
                "context": question.context,
                "tried": question.tried,
                "problem_type": question.problem_type,
            },
            reference_docs=reference_docs,
        )

        with transaction.atomic():
            question.generated_reference = result.get("reference", "")
            question.generated_question = result.get("question", "")
            question.status = "completed"
            question.error_message = None
            question.save(
                update_fields=[
                    "generated_reference",
                    "generated_question",
                    "status",
                    "error_message",
                    "updated_at",
                ]
            )

            doc_ids = result.get("document_ids", [])
            if doc_ids:
                question.knowledge_documents.set(doc_ids)

    except Exception as e:
        question.status = "failed"
        question.error_message = str(e)
        question.save(update_fields=["status", "error_message", "updated_at"])

        return Response(
            {"detail": "質問生成に失敗しました。再試行してください。", "code": "generation_failed"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return Response(QuestionSerializer(question).data, status=status.HTTP_200_OK)


# ----------------------------------------------------------------
# POST /questions/{id}/refine
# ----------------------------------------------------------------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def refine_question(request, pk):
    """
    文体を調整する
    """
    question = get_question_or_404(pk, request.user)

    if question.status != "completed":
        return Response(
            {"detail": "文体調整は生成済みの質問にのみ実行できます。", "code": "invalid_status"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = QuestionRefineSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    tone = serializer.validated_data["tone"]
    question.status = "processing"
    question.save(update_fields=["status"])

    try:
        from apps.rag.logic.rag_service import refine_question_text

        result = refine_question_text(
            original_question=question.generated_question,
            tone=tone,
        )

        with transaction.atomic():
            question.generated_question = result.get("question", question.generated_question)
            question.status = "completed"
            question.save(update_fields=["generated_question", "status", "updated_at"])

    except Exception as e:
        question.status = "failed"
        question.error_message = str(e)
        question.save(update_fields=["status", "error_message", "updated_at"])

        return Response(
            {"detail": "文体調整に失敗しました。", "code": "refine_failed"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return Response(QuestionSerializer(question).data, status=status.HTTP_200_OK)


# ----------------------------------------------------------------
# PATCH /questions/{id}/resolve
# ----------------------------------------------------------------
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def resolve_question(request, pk):
    """
    解決フラグを更新する
    """
    question = get_question_or_404(pk, request.user)

    serializer = QuestionResolveSerializer(question, data=request.data, partial=False)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    question = serializer.save()
    return Response(QuestionSerializer(question).data, status=status.HTTP_200_OK)
