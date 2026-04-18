from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.models import UserProfile

from .services.aggregator import DashboardAggregator
from .services.org_aggregator import OrgAggregator


# ---------------------------------------------------------
# 1. 全体ダッシュボード (管理画面用)
# ---------------------------------------------------------
class AdminDashboardAPIView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        from datetime import date

        from apps.questions.models import Question

        from .services.org_aggregator import OrgAggregator

        # 認証済みなら組織で絞り込む、未認証なら全件（開発用）
        if request.user.is_authenticated:
            profile = getattr(request.user, "profile", None)
            organization = getattr(profile, "organization", None) if profile else None
            if profile is None or organization is None:
                return Response(
                    {"detail": "プロフィールまたは組織情報が取得できませんでした。"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            qs = Question.objects.filter(organization=organization)
        else:
            qs = Question.objects.all()

        # 集計
        block = OrgAggregator._block_analysis(qs)
        trends = OrgAggregator._trends(qs)
        total = qs.count()
        today = date.today()
        this_month = qs.filter(
            created_at__year=today.year,
            created_at__month=today.month,
        ).count()

        summary_cards = [
            {"title": "総質問数", "value": str(total), "sub": f"今月 {this_month}件"},
            {"title": "平均詰まり時期", "value": "入社2週目", "sub": "データより算出"},
            {"title": "注力すべき改善策", "value": OrgAggregator._suggest_improvement_title(qs), "sub": "詰まり上位タイプより"},
            {"title": "当月生成数", "value": str(this_month), "sub": f"総計 {total}件"},
        ]

        stuck_type_rows = [
            {"label": row["label"], "count": row["count"], "change": row["trend"]}
            for row in block["type_ranking"]
        ]

        history = trends["question_creation_history"]
        chart_data = {
            "weekly_labels": [h["month"] for h in history],
            "weekly_counts": [h["count"] for h in history],
        }

        return Response(
            {
                "summary_cards": summary_cards,
                "stuck_type_rows": stuck_type_rows,
                "chart_data": chart_data,
                "manual_proposals": OrgAggregator._manual_proposals(qs),
            },
            status=status.HTTP_200_OK,
        )
# ---------------------------------------------------------
# 2. 共通ユーティリティ
# ---------------------------------------------------------
def _get_profile_or_400(user):
    """ユーザーからプロフィールを取得し、存在しない場合はResponse(400)を返す"""
    try:
        return user.profile, None
    except UserProfile.DoesNotExist:
        return None, Response(
            {"detail": "プロフィール情報が取得できませんでした。"},
            status=status.HTTP_400_BAD_REQUEST,
        )


# ---------------------------------------------------------
# 3. 個人ダッシュボード (メンバー用)
# ---------------------------------------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def personal_summary(request):
    """個人ダッシュボード: 統計情報の取得"""
    profile, err = _get_profile_or_400(request.user)
    if err:
        return err

    # admin は個人ダッシュボードにアクセス不可（404で隠蔽）
    if profile.role == "admin":
        return Response(
            {"detail": "該当するリソースが見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    data = DashboardAggregator.get_personal_stats(request.user)
    return Response(data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def recent_questions(request):
    """個人ダッシュボード: 最近の質問履歴の取得"""
    profile, err = _get_profile_or_400(request.user)
    if err:
        return err

    if profile.role == "admin":
        return Response(
            {"detail": "該当するリソースが見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        limit = int(request.query_params.get("limit", 10))
        limit = min(limit, 50)
    except ValueError:
        return Response(
            {"detail": "limitは整数で指定してください。"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    
    data = DashboardAggregator.get_recent_questions(request.user, limit=limit)
    return Response(data, status=status.HTTP_200_OK)


# ---------------------------------------------------------
# 4. 管理者用既存API（移行用）
# ---------------------------------------------------------
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):
    """全体ダッシュボード: DB接続済みの既存ロジック"""
    profile, err = _get_profile_or_400(request.user)
    if err:
        return err

    if profile.role != "admin":
        return Response(
            {"detail": "該当するリソースが見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    # 既存の集計ロジックを呼び出し
    data = OrgAggregator.get_admin_stats(profile.organization)
    return Response(data, status=status.HTTP_200_OK)