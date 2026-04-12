from django.urls import path

from . import views

urlpatterns = [
    path("summary/", views.personal_summary, name="dashboard-personal-summary"),
    path("recent/", views.recent_questions, name="dashboard-recent-questions"),
    path("admin/", views.admin_dashboard, name="dashboard-admin"),
]
