from django.urls import path

from .views import (
    generate_question,
    list_and_create_questions,
    manage_question,
    refine_question,
    resolve_question,
    update_question,
)


urlpatterns = [
    path("", list_and_create_questions, name="question-list-create"),
    path("<uuid:pk>/", manage_question, name="question-detail-delete"),
    path("<uuid:pk>/update/", update_question, name="question-update"),
    path("<uuid:pk>/generate/", generate_question, name="question-generate"),
    path("<uuid:pk>/refine/", refine_question, name="question-refine"),
    path("<uuid:pk>/resolve/", resolve_question, name="question-resolve"),
    path("<uuid:pk>/", views.manage_question, name="manage_question"),
]
