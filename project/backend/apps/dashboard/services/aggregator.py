from django.db.models import Count

from apps.questions.models import Question


class DashboardAggregator:
    @staticmethod
    def get_personal_stats(user):
        total_qs = Question.objects.filter(user=user).count()
        unresolved_qs = Question.objects.filter(user=user, is_resolved=False).count()
        user_qs = Question.objects.filter(user=user)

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

        # --- [左下：本人がやったことの履歴用] ---
        # 実際に DB の tried に入っている「試行:〇〇」の部分から直近3件を抽出
        # ※シンプルに直近の Question レコードから tried を取得
        latest_questions = user_qs.order_by("-created_at")[:3]
        recent_done_actions = []
        for q in latest_questions:
            # "試行:マニュアルを読んだ / @@manual@@" などの文字列から日本語部分を抽出
            if "試行:" in q.tried:
                action_text = q.tried.split("試行:")[1].split(" /")[0]
                recent_done_actions.append(action_text)

        if not recent_done_actions:
            recent_done_actions = ["まだ履歴がありません"]

        # --- [右中：円グラフ統計用] ---
        ACTION_LABELS = {
            "manual": "マニュアル確認",
            "search": "検索活用",
            "colleague": "同僚相談",
            "trial": "自己試行",
            "none": "未実施",
        }
        action_stats = []
        for key, label in ACTION_LABELS.items():
            count = user_qs.filter(tried__contains=f"@@{key}@@").count()
            percent = round((count / total_qs * 100)) if total_qs > 0 else 0
            action_stats.append({"key": key, "label": label, "percent": percent})

        return {
            "stats": {
                "total_questions": total_qs,
                "block_timing": "入社直後" if total_qs < 10 else "安定期",
                "block_rate": block_rate,
                "block_point": top_point,
                "next_action": next_action,
            },
            "recent_done_actions": recent_done_actions,  # 左下ActionHistoryList用
            "action_stats": action_stats,  # 円グラフ用
            "distribution": [],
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
