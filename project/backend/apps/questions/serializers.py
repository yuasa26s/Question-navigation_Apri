from rest_framework import serializers
from .models import Question


class QuestionSerializer(serializers.ModelSerializer):
    """
    Question モデルの読み取り用シリアライザ
    GET /questions, GET /questions/{id} で使用
    """
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    knowledge_documents = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = [
            "id",
            "user_id",
            "organization",
            "knowledge_documents",
            "problem_type",
            "tried",
            "context",
            "generated_reference",
            "generated_question",
            "status",
            "error_message",
            "is_resolved",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user_id",
            "organization",
            "knowledge_documents",
            "generated_reference",
            "generated_question",
            "status",
            "error_message",
            "created_at",
            "updated_at",
        ]

    def get_knowledge_documents(self, obj):
        """
        knowledge_documents は id と title のみ返す
        """
        return [
            {"id": str(doc.id), "title": doc.title}
            for doc in obj.knowledge_documents.all()
        ]


class QuestionCreateSerializer(serializers.ModelSerializer):
    """
    POST /questions で使用する入力用シリアライザ
    """
    class Meta:
        model = Question
        fields = [
            "problem_type",
            "tried",
            "context",
        ]

    def validate_context(self, value):
        """
        context は10文字以上必須
        """
        if not value or not value.strip():
            raise serializers.ValidationError("context は必須です。")
        if len(value.strip()) < 10:
            raise serializers.ValidationError("context は10文字以上入力してください。")
        return value

    def validate_problem_type(self, value):
        """
        problem_type は choices に含まれる値のみ許可（null も許可）
        """
        if value is None:
            return value
        valid_choices = [choice[0] for choice in Question.PROBLEM_TYPE_CHOICES]
        if value not in valid_choices:
            raise serializers.ValidationError(
                f"problem_type は {valid_choices} のいずれかを指定してください。"
            )
        return value


class QuestionUpdateSerializer(serializers.ModelSerializer):
    """
    PATCH /questions/{id} で使用する更新用シリアライザ
    status が draft または failed の場合のみ使用可能
    """
    class Meta:
        model = Question
        fields = [
            "problem_type",
            "tried",
            "context",
        ]

    def validate_context(self, value):
        if value is not None and len(value.strip()) < 10:
            raise serializers.ValidationError("context は10文字以上入力してください。")
        return value


class QuestionResolveSerializer(serializers.ModelSerializer):
    """
    PATCH /questions/{id}/resolve で使用するシリアライザ
    is_resolved のみ更新可能
    """
    class Meta:
        model = Question
        fields = ["is_resolved"]

    def validate_is_resolved(self, value):
        if not isinstance(value, bool):
            raise serializers.ValidationError("is_resolved は boolean 型で指定してください。")
        return value


class QuestionRefineSerializer(serializers.Serializer):
    """
    POST /questions/{id}/refine で使用するシリアライザ
    tone のみ受け取る
    """
    TONE_CHOICES = ["polite", "casual", "concise", "neutral"]

    tone = serializers.ChoiceField(choices=TONE_CHOICES)
