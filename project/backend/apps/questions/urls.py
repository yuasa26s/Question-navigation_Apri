from django.urls import path

from .views import generate_question_mock, get_question_mock

urlpatterns = [
    # pathの第一引数は空にすることで、親の 'api/questions/' に続く形になります
    # <uuid:pk> とすることで、Next.jsから送られてくるIDを受け取ります
    path("<uuid:pk>/generate/", generate_question_mock, name="question-generate-mock"),
    path("<uuid:pk>/", get_question_mock, name="question-detail-mock"),
]
