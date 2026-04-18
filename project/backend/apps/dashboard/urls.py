from django.urls import path

from . import views

urlpatterns = [
    # 個人ダッシュボード
    path("summary/", views.personal_summary, name="dashboard-personal-summary"),
    path("recent/", views.recent_questions, name="dashboard-recent-questions"),
    # 全体ダッシュボード（admin のみ）
    path("admin/", views.AdminDashboardAPIView.as_view(), name="dashboard-admin"),
]
