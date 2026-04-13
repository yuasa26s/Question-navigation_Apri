from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.users.models import UserProfile

from .services.aggregator import DashboardAggregator
from .services.org_aggregator import OrgAggregator


def _get_profile_or_400(user):
    try:
        return user.profile, None
    except UserProfile.DoesNotExist:
        return None, Response(
            {"detail": "プロフィール情報が取得できませんでした。"},
            status=status.HTTP_400_BAD_REQUEST,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def personal_summary(request):
    """個人ダッシュボード: member のみアクセス可"""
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
    """個人ダッシュボード: member のみアクセス可"""
    profile, err = _get_profile_or_400(request.user)
    if err:
        return err

    # admin は個人ダッシュボードにアクセス不可（404で隠蔽）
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


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):
    """全体ダッシュボード: admin のみアクセス可"""
    profile, err = _get_profile_or_400(request.user)
    if err:
        return err

    # member は全体ダッシュボードにアクセス不可（404で隠蔽）
    if profile.role != "admin":
        return Response(
            {"detail": "該当するリソースが見つかりません。"},
            status=status.HTTP_404_NOT_FOUND,
        )

    data = OrgAggregator.get_admin_stats(profile.organization)
    return Response(data, status=status.HTTP_200_OK)
