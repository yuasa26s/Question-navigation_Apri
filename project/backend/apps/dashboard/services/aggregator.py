from django.db.models import Count

from apps.questions.models import Question


class DashboardAggregator:
    @staticmethod
    def get_personal_stats(user):
        total_qs = Question.objects.filter(user=user).count()
        unresolved_qs = Question.objects.filter(user=user, is_resolved=False).count()

        block_rate = f"{(unresolved_qs / total_qs * 100):.0f}%" if total_qs > 0 else "0%"

        type_counts = (
            Question.objects.filter(user=user)
            .values("problem_type")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        top_point = type_counts[0]["problem_type"] if type_counts else "なし"

        advice_map = {
            "terminology": "用語の基礎をドキュメントで再確認しましょう",
            "procedure": "作業手順書のステップを細かく見直すと良さそうです",
            "error": "エラーログの共通パターンを整理してみましょう",
        }
        next_action = advice_map.get(top_point, "現在の調子で継続しましょう")

        return {
            "stats": {
                "total_questions": total_qs,
                "block_timing": "入社直後" if total_qs < 10 else "安定期",
                "block_rate": block_rate,
                "block_point": top_point,
                "next_action": next_action,
            },
            "recent_questions": DashboardAggregator.get_recent_questions(user),
        }

    @staticmethod
    def get_recent_questions(user, limit=10):
        recent_qs = Question.objects.filter(user=user).order_by("-created_at")[:limit]
        return [
            {
                "id": str(q.id),
                "title": q.context[:20] + "...",
                "date": q.created_at.strftime("%-m月%-d日"),
                "is_resolved": q.is_resolved,
            }
            for q in recent_qs
        ]
