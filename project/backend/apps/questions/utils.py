from django.http import Http404
from django.shortcuts import get_object_or_404

from .models import Question


def get_question_or_404(pk, user):
    profile = getattr(user, "profile", None)
    if not profile:
        raise Http404("UserProfile does not exist.")

    organization = profile.organization
    role = profile.role

    if role == "admin":
        queryset = Question.objects.filter(organization=organization)
    else:
        queryset = Question.objects.filter(user=user)

    return get_object_or_404(queryset, id=pk)
