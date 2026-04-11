"""
apps/dashboard/services/org_aggregator.py

全体ダッシュボード（Admin向け）の集計クエリロジック。
Question / UserProfile / Organization モデルから集計する。
"""

from datetime import date

from django.db.models import Count, Q
from django.db.models.functions import TruncMonth

from apps.questions.models import Question
from apps.users.models import UserProfile


class OrgAggregator:

    @staticmethod
    def get_admin_stats(organization) -> dict:
        """
        組織全体の統計を返す。
        admin ロールのユーザーのみ呼び出し可。

        Returns:
            設計書に準拠した全体ダッシュボード用 dict
        """
        qs = Question.objects.filter(organization=organization)

        return {
            "summary_cards": OrgAggregator._summary_cards(organization, qs),
            "block_analysis": OrgAggregator._block_analysis(qs),
            "trends": OrgAggregator._trends(qs),
            "user_insights": OrgAggregator._user_insights(organization, qs),
            "manual_proposals": OrgAggregator._manual_proposals(qs),
        }

    # ----------------------------------------------------------------
    # summary_cards
    # ----------------------------------------------------------------
    @staticmethod
    def _summary_cards(organization, qs) -> dict:
        total = qs.count()

        # 今月・先月の件数（月次トレンド計算用）
        today = date.today()
        this_month = qs.filter(
            created_at__year=today.year,
            created_at__month=today.month,
        ).count()
        last_month_date = today.replace(day=1) - __import__("datetime").timedelta(days=1)
        last_month = qs.filter(
            created_at__year=last_month_date.year,
            created_at__month=last_month_date.month,
        ).count()

        if last_month > 0:
            trend_pct = int((this_month - last_month) / last_month * 100)
            monthly_trend = f"+{trend_pct}%" if trend_pct >= 0 else f"{trend_pct}%"
        else:
            monthly_trend = "-%"

        # 請求情報（OrganizationモデルのStripeフィールドから取得）
        current_period_end = getattr(organization, "current_period_end", None)
        billing_date = current_period_end.strftime("%Y-%m-%d") if current_period_end else None

        # 詰まりタイミング（入社日からの週数中央値）
        profiles = UserProfile.objects.filter(
            organization=organization,
            joined_at__isnull=False,
        )
        block_timing_label = OrgAggregator._calc_block_timing_label(profiles, qs)

        # 未解決率（no_action_rate の近似値として使用）
        unresolved = qs.filter(is_resolved=False).count()
        unresolved_rate = f"{int(unresolved / total * 100)}%" if total > 0 else "0%"

        return {
            "billing": {
                "amount": None,  # Stripe連携後に実装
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

    # ----------------------------------------------------------------
    # block_analysis
    # ----------------------------------------------------------------
    @staticmethod
    def _block_analysis(qs) -> dict:
        # 詰まり種類ランキング
        type_ranking_qs = (
            qs.exclude(problem_type__isnull=True)
            .values("problem_type")
            .annotate(count=Count("id"))
            .order_by("-count")
        )

        PROBLEM_TYPE_LABELS = {
            "terminology": "用語理解不足",
            "procedure": "手順理解不足",
            "error": "エラー",
            "prerequisite": "前提知識不足",
            "understanding": "状況理解不足",
            "unclassified": "未分類",
        }

        type_ranking = [
            {
                "label": PROBLEM_TYPE_LABELS.get(r["problem_type"], r["problem_type"]),
                "count": r["count"],
                "trend": "-%",  # 前月比は月次データが揃ったら実装
            }
            for r in type_ranking_qs
        ]

        # 事前行動分析（tried フィールドの有無で近似）
        total = qs.count() or 1
        tried_nothing = qs.filter(Q(tried__isnull=True) | Q(tried="")).count()
        tried_something = total - tried_nothing

        pre_question_actions = {
            "tried_nothing": int(tried_nothing / total * 100),
            "manual_check": int(tried_something * 0.45),  # tried有りの中の内訳（MVP近似値）
            "search_self": int(tried_something * 0.30),
            "multiple_trials": int(tried_something * 0.25),
        }

        # ステップ別詰まり件数（statusで近似）
        step_block_counts = [
            {"step": "詰まりタイプ選択", "count": qs.exclude(problem_type__isnull=True).count()},
            {
                "step": "フリーテキスト",
                "count": qs.filter(
                    status__in=["draft", "processing", "completed", "failed"]
                ).count(),
            },
            {
                "step": "質問生成",
                "count": qs.filter(status__in=["processing", "completed", "failed"]).count(),
            },
            {"step": "文体調整", "count": qs.filter(status="completed").count()},
        ]

        return {
            "type_ranking": type_ranking,
            "pre_question_actions": pre_question_actions,
            "step_block_counts": step_block_counts,
        }

    # ----------------------------------------------------------------
    # trends
    # ----------------------------------------------------------------
    @staticmethod
    def _trends(qs) -> dict:
        monthly = (
            qs.annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(count=Count("id"))
            .order_by("month")
        )

        question_creation_history = [
            {
                "month": (
                    r["month"].strftime("%-m月")
                    if r["month"].month != 1
                    else r["month"].strftime("%y年%-m月")
                ),
                "count": r["count"],
            }
            for r in monthly
        ]

        return {"question_creation_history": question_creation_history}

    # ----------------------------------------------------------------
    # user_insights
    # ----------------------------------------------------------------
    @staticmethod
    def _user_insights(organization, qs) -> list:
        profiles = UserProfile.objects.filter(organization=organization).select_related("user")

        insights = []
        for profile in profiles:
            user_qs = qs.filter(user=profile.user)
            if not user_qs.exists():
                continue

            # 最多詰まりタイプ
            top_type = (
                user_qs.exclude(problem_type__isnull=True)
                .values("problem_type")
                .annotate(count=Count("id"))
                .order_by("-count")
                .first()
            )

            PROBLEM_TYPE_LABELS = {
                "terminology": "用語理解不足",
                "procedure": "手順理解不足",
                "error": "エラー",
                "prerequisite": "前提知識不足",
                "understanding": "状況理解不足",
                "unclassified": "未分類",
            }

            main_block = (
                PROBLEM_TYPE_LABELS.get(top_type["problem_type"], "なし") if top_type else "なし"
            )

            # 在籍週数
            tenure_label = OrgAggregator._tenure_label(profile)

            insights.append(
                {
                    "name": profile.user.get_full_name() or profile.user.username,
                    "team": profile.department or "未設定",
                    "role": profile.role,
                    "tenure": tenure_label,
                    "main_block_type": main_block,
                }
            )

        return insights

    # ----------------------------------------------------------------
    # manual_proposals（マニュアル改善提案）
    # ----------------------------------------------------------------
    @staticmethod
    def _manual_proposals(qs) -> list:
        """
        詰まりの多いタイプ上位3件からマニュアル改善提案を生成する。
        MVP段階ではルールベースで生成。
        将来的にLLMで自動生成予定。
        """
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

    # ----------------------------------------------------------------
    # ヘルパー
    # ----------------------------------------------------------------
    @staticmethod
    def _tenure_label(profile) -> str:
        if not profile.joined_at:
            return "不明"
        delta = (date.today() - profile.joined_at).days
        weeks = delta // 7
        if weeks < 4:
            return f"入社{weeks + 1}週目"
        months = delta // 30
        return f"入社{months}ヶ月目"

    @staticmethod
    def _calc_block_timing_label(profiles, qs) -> str:
        """入社からの週数の中央値を返す（簡易実装）"""
        week_counts = []
        for profile in profiles:
            if not profile.joined_at:
                continue
            first_q = qs.filter(user=profile.user).order_by("created_at").first()
            if not first_q:
                continue
            delta = (first_q.created_at.date() - profile.joined_at).days
            week_counts.append(delta // 7)

        if not week_counts:
            return "データなし"

        week_counts.sort()
        median = week_counts[len(week_counts) // 2]
        return f"入社{median + 1}週目"

    @staticmethod
    def _suggest_improvement_title(qs) -> str:
        top = (
            qs.exclude(problem_type__isnull=True)
            .values("problem_type")
            .annotate(count=Count("id"))
            .order_by("-count")
            .first()
        )
        TITLE_MAP = {
            "prerequisite": "前提知識ドキュメントの整備",
            "procedure": "手順書の改善",
            "terminology": "用語集の作成",
            "error": "エラーFAQの整備",
            "understanding": "背景説明の充実",
        }
        return TITLE_MAP.get(top["problem_type"], "質問文化の促進") if top else "質問文化の促進"
