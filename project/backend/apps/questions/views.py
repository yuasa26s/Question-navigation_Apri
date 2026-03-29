from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Question
from .serializers import (
    QuestionCreateSerializer,
    QuestionRefineSerializer,
    QuestionResolveSerializer,
    QuestionSerializer,
    QuestionUpdateSerializer,
)


def get_question_or_404(pk, user):
    """
    質問を取得する共通関数
    - admin は全ユーザーの質問を取得可能
    - member は自分の質問のみ取得可能
    - 存在しない・権限がない場合は None を返す（404扱い）
    """
    try:
        profile = user.profile
        is_admin = profile.role == "admin"
    except Exception:
        is_admin = False

    if is_admin:
        return Question.objects.filter(id=pk).first()
    else:
        return Question.objects.filter(id=pk, user=user).first()


# ----------------------------------------------------------------
# POST /questions
# ----------------------------------------------------------------
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_question(request):
    """
    質問を新規作成する
    - problem_type / tried は null 許可
    - context は10文字以上必須
    """
    serializer = QuestionCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    try:
        organization = request.user.profile.organization
    except Exception:
        return Response(
            {"detail": "組織情報が取得できませんでした。"},
            status=status.HTTP_400_BAD_REQUEST,
        )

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
# GET /questions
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
        is_admin = profile.role == "admin"
        organization = profile.organization
    except Exception:
        return Response(
            {"detail": "プロフィール情報が取得できませんでした。"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if request.method == "GET":
        if is_admin:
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

    if is_admin:
        questions = Question.objects.filter(organization=organization)
    else:
        questions = Question.objects.filter(user=request.user)

    serializer = QuestionSerializer(questions, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


# ----------------------------------------------------------------
# GET /questions/{id}  /  DELETE /questions/{id}
# ----------------------------------------------------------------
@api_view(["GET", "DELETE"])
@permission_classes([IsAuthenticated])
def manage_question(request, pk):
    """
    GET    /api/questions/{id}/ → 詳細取得
    DELETE /api/questions/{id}/ → 削除
    """
    question = get_question_or_404(pk, request.user)
    if not question:
        return Response(
            {"detail": "質問が見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "GET":
        return Response(
            QuestionSerializer(question).data,
            status=status.HTTP_200_OK,
        )

    elif request.method == "DELETE":
        question.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ----------------------------------------------------------------
# PATCH /questions/{id}
# ----------------------------------------------------------------
@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def update_question(request, pk):
    """
    質問を更新する
    - status が draft または failed の場合のみ更新可能
    - processing / completed の場合は 400 を返す
    """
    question = get_question_or_404(pk, request.user)
    if not question:
        return Response(
            {"detail": "質問が見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    if question.status == "processing":
        return Response(
            {"detail": "現在生成中のため変更できません。", "code": "invalid_status"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if question.status == "completed":
        return Response(
            {"detail": "生成済みの質問は編集できません。編集する場合は draft に戻してください。", "code": "invalid_status"},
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
    - status が draft または failed の場合のみ実行可能
    - 実行中は status を processing に変更
    - 完了後は status を completed に変更
    """
    question = get_question_or_404(pk, request.user)
    if not question:
        return Response(
            {"detail": "質問が見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    if question.status in ["processing", "completed"]:
        return Response(
            {"detail": "現在生成中、または生成済みのリソースです。", "code": "invalid_status"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # processing に変更
    question.status = "processing"
    question.save(update_fields=["status"])

    try:
        from apps.rag.logic.rag_service import (
            generate_question_text,
            search_relevant_documents,
        )

        # RAG検索
        reference_docs = search_relevant_documents(
            context=question.context,
            problem_type=question.problem_type,
            organization=question.organization,
        )

        # 質問生成
        result = generate_question_text(
            user_input={
                "context": question.context,
                "tried": question.tried,
                "problem_type": question.problem_type,
            },
            reference_docs=reference_docs,
        )

        # 結果を保存
        question.generated_reference = result.get("reference", "")
        question.generated_question = result.get("question", "")
        question.status = "completed"
        question.error_message = None
        question.save(update_fields=[
            "generated_reference",
            "generated_question",
            "status",
            "error_message",
            "updated_at",
        ])

        # knowledge_documents を紐づけ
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
    文体を調整して generated_question を上書きする
    - status が completed の場合のみ実行可能
    """
    question = get_question_or_404(pk, request.user)
    if not question:
        return Response(
            {"detail": "質問が見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    if question.status != "completed":
        return Response(
            {"detail": "文体調整は生成済みの質問にのみ実行できます。", "code": "invalid_status"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = QuestionRefineSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    tone = serializer.validated_data["tone"]

    # processing に変更
    question.status = "processing"
    question.save(update_fields=["status"])

    try:
        from apps.rag.logic.rag_service import refine_question_text

        result = refine_question_text(
            original_question=question.generated_question,
            tone=tone,
        )

        question.generated_question = result.get("question", question.generated_question)
        question.status = "completed"
        question.save(update_fields=["generated_question", "status", "updated_at"])

    except Exception as e:
        question.status = "completed"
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
    if not question:
        return Response(
            {"detail": "質問が見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    serializer = QuestionResolveSerializer(question, data=request.data, partial=False)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    question = serializer.save()
    return Response(QuestionSerializer(question).data, status=status.HTTP_200_OK)


