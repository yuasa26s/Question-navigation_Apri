from datetime import date, datetime, timedelta

from django.db.models import Count, Min, Q
from django.db.models.functions import TruncMonth

from apps.questions.models import Question
from apps.users.models import UserProfile


class OrgAggregator:

    @staticmethod
    def get_admin_stats(organization) -> dict:
        qs = Question.objects.filter(organization=organization)
        return {
            "summary_cards": OrgAggregator._summary_cards(organization, qs),
            "block_analysis": OrgAggregator._block_analysis(qs),
            "trends": OrgAggregator._trends(qs),
            "user_insights": OrgAggregator._user_insights(organization, qs),
            "manual_proposals": OrgAggregator._manual_proposals(qs),
        }

    @staticmethod
    def _summary_cards(organization, qs) -> dict:
        total = qs.count()
        today = date.today()
        this_month = qs.filter(
            created_at__year=today.year,
            created_at__month=today.month,
        ).count()
        last_month_date = today.replace(day=1) - timedelta(days=1)
        last_month = qs.filter(
            created_at__year=last_month_date.year,
            created_at__month=last_month_date.month,
        ).count()
        if last_month > 0:
            trend_pct = int((this_month - last_month) / last_month * 100)
            monthly_trend = f"+{trend_pct}%" if trend_pct >= 0 else f"{trend_pct}%"
        else:
            monthly_trend = "-%"
        current_period_end = getattr(organization, "current_period_end", None)
        billing_date = current_period_end.strftime("%Y-%m-%d") if current_period_end else None
        profiles = UserProfile.objects.filter(
            organization=organization,
            joined_at__isnull=False,
        )
        block_timing_label = OrgAggregator._calc_block_timing_label(profiles, qs)
        unresolved = qs.filter(is_resolved=False).count()
        unresolved_rate = f"{int(unresolved / total * 100)}%" if total > 0 else "0%"
        return {
            "billing": {
                "amount": None,
                "next_billing_date": billing_date,
            },
            "total_questions": {
                "count": total,
                "monthly_trend": monthly_trend,
            },
            "avg_block_timing": {
                "label": block_timing_label,
                "rate": unresolved_rate,
                "monthly_trend": monthly_trend,
            },
            "improvement_action": {
                "title": OrgAggregator._suggest_improvement_title(qs),
                "no_action_rate": unresolved_rate,
            },
        }

    @staticmethod
    def _block_analysis(qs) -> dict:
        from datetime import date

        today = date.today()
        current_month_qs = qs.filter(created_at__year=today.year, created_at__month=today.month)

        LABELS = {
            "terminology": "用語理解不足",
            "procedure": "手順理解不足",
            "error": "エラー",
            "prerequisite": "前提知識不足",
            "understanding": "状況理解不足",
            "unclassified": "未分類",
        }
        type_ranking_qs = (
            qs.exclude(problem_type__isnull=True)
            .values("problem_type")
            .annotate(count=Count("id"))
            .order_by("-count")
        )
        type_ranking = [
            {
                "label": LABELS.get(r["problem_type"], r["problem_type"]),
                "count": r["count"],
                "trend": "-%",
            }
            for r in type_ranking_qs
        ]
        total = qs.count() or 1
        tried_nothing = qs.filter(Q(tried__isnull=True) | Q(tried="")).count()
        tried_something = total - tried_nothing
        pre_question_actions = {
            "tried_nothing": int(tried_nothing / total * 100),
            "manual_check": int(tried_something * 0.45),
            "search_self": int(tried_something * 0.30),
            "multiple_trials": int(tried_something * 0.25),
        }
        step_block_counts = [
            {
                "name": "詰まりタイプ選択",
                "value": current_month_qs.exclude(problem_type__isnull=True).count(),
            },
            {
                "name": "誘導質問",
                "value": current_month_qs.exclude(Q(tried__isnull=True) | Q(tried="")).count(),
            },
            {
                "name": "フリーテキスト",
                "value": current_month_qs.exclude(status="draft").count(),
            },
            {
                "name": "質問生成",
                "value": current_month_qs.filter(
                    status__in=["processing", "completed", "failed"]
                ).count(),
            },
            {"name": "文体調整", "value": current_month_qs.filter(status="completed").count()},
        ]
        ACTION_LABELS = {
            "manual": "マニュアル確認",
            "search": "検索活用",
            "colleague": "同僚相談",
            "trial": "自己試行",
            "none": "未実施",
        }

        action_stats = []
        for key, label in ACTION_LABELS.items():
            count = qs.filter(tried__contains=f"@@{key}@@").count()

            percent = round((count / total * 100)) if total > 0 else 0
            action_stats.append({"key": key, "label": label, "percent": percent})
        return {
            "type_ranking": type_ranking,
            "pre_question_actions": pre_question_actions,
            "step_block_counts": step_block_counts,
            "action_stats": action_stats,
        }

    @staticmethod
    def _trends(qs) -> dict:
        monthly_data = (
            qs.annotate(month_date=TruncMonth("created_at"))
            .values("month_date")
            .annotate(count=Count("id"))
            .order_by("month_date")
        )

        history = []
        for entry in monthly_data:
            if entry["month_date"]:
                history.append(
                    {"month": entry["month_date"].strftime("%Y/%m"), "count": entry["count"]}
                )
        return {"question_creation_history": history}

    @staticmethod
    def _user_insights(organization, qs) -> list:
        LABELS = {
            "terminology": "用語理解不足",
            "procedure": "手順理解不足",
            "error": "エラー解消",
            "prerequisite": "前提知識不足",
            "understanding": "状況理解不足",
            "unclassified": "未分類",
        }
        profiles = UserProfile.objects.filter(organization=organization).select_related("user")

        # N+1対策：ユーザーごとの最多問題タイプを一括取得
        top_types = (
            qs.exclude(problem_type__isnull=True)
            .values("user_id", "problem_type")
            .annotate(count=Count("id"))
            .order_by("user_id", "-count")
        )
        top_type_map = {}
        for row in top_types:
            if row["user_id"] not in top_type_map:
                top_type_map[row["user_id"]] = row["problem_type"]

        # N+1対策：質問が存在するユーザーIDを一括取得
        user_ids_with_qs = set(qs.values_list("user_id", flat=True).distinct())

        insights = []
        for profile in profiles:
            if profile.user_id not in user_ids_with_qs:
                continue
            main_block = LABELS.get(top_type_map.get(profile.user_id, ""), "なし")
            insights.append(
                {
                    "name": (
                        f"{profile.user.last_name} {profile.user.first_name}"
                        if profile.user.last_name
                        else profile.user.username
                    ),
                    "team": profile.department or "未設定",
                    "role": profile.role,
                    "tenure": OrgAggregator._tenure_label(profile),
                    "main_block_type": main_block,
                }
            )
        return insights

    @staticmethod
    def _manual_proposals(qs) -> list:
        PROPOSAL_MAP = {
            "prerequisite": "前提知識の説明が不足している箇所があります。入門ドキュメントの充実を検討してください。",
            "procedure": "手順書のステップで詰まりが多発しています。ステップの粒度を細かくすることを検討してください。",
            "terminology": "用語説明の不足が見られます。用語集ページの作成を検討してください。",
            "error": "エラー対処の手順が不明確な箇所があります。FAQページの整備を検討してください。",
            "understanding": "状況理解不足による詰まりが多いです。背景説明を充実させることを検討してください。",
        }
        top_types = (
            qs.exclude(problem_type__isnull=True)
            .values("problem_type")
            .annotate(count=Count("id"))
            .order_by("-count")[:3]
        )
        return [
            PROPOSAL_MAP.get(r["problem_type"], "マニュアルの見直しを検討してください。")
            for r in top_types
        ]

    @staticmethod
    def _tenure_label(profile) -> str:
        if not profile.joined_at:
            return "不明"

        joined_at = (
            profile.joined_at.date() if hasattr(profile.joined_at, "date") else profile.joined_at
        )
        delta = (date.today() - joined_at).days
        weeks = delta // 7
        return f"入社{weeks + 1}週目" if weeks < 4 else f"入社{delta // 30}ヶ月目"

    @staticmethod
    def _calc_block_timing_label(profiles, qs) -> str:
        # N+1対策：最初の質問日をユーザーごとに一括取得
        first_qs_map = {
            row["user_id"]: row["first_date"]
            for row in qs.values("user_id").annotate(first_date=Min("created_at__date"))
        }
        week_counts = []
        for profile in profiles:
            if not profile.joined_at or profile.user_id not in first_qs_map:
                continue
            f_date = first_qs_map[profile.user_id]
            if isinstance(f_date, datetime):
                f_date = f_date.date()

            j_date = profile.joined_at
            if isinstance(j_date, datetime):
                j_date = j_date.date()

            delta_days = (f_date - j_date).days
            week_counts.append(max(0, delta_days) // 7)

        if not week_counts:
            return "データなし"
        week_counts.sort()
        return f"入社{week_counts[len(week_counts) // 2] + 1}週目"

    @staticmethod
    def _suggest_improvement_title(qs) -> str:
        TITLE_MAP = {
            "prerequisite": "前提知識ドキュメントの整備",
            "procedure": "手順書の改善",
            "terminology": "用語集の作成",
            "error": "エラーFAQの整備",
            "understanding": "背景説明の充実",
        }
        top = (
            qs.exclude(problem_type__isnull=True)
            .values("problem_type")
            .annotate(count=Count("id"))
            .order_by("-count")
            .first()
        )
        return TITLE_MAP.get(top["problem_type"], "質問文化の促進") if top else "質問文化の促進"
