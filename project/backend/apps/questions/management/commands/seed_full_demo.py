import calendar
import random
import uuid
from datetime import date, datetime, timedelta

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.organizations.models import Organization
from apps.questions.models import Question
from apps.users.models import UserProfile


class Command(BaseCommand):
    help = "デモ用データの修正：佐藤さんの整合性とダッシュボード用ユーザー構成の最適化"

    def handle(self, *args, **options):
        # 1. クリーンアップ (ここが古いデータを消してくれます)
        org_name = "株式会社Aシステム"
        Question.objects.filter(organization__name=org_name).delete()
        target_org, _ = Organization.objects.get_or_create(
            name=org_name,
            defaults={"id": uuid.uuid4(), "plan": "premium", "is_active": True},
        )

        base_date = date(2026, 4, 30)

        # 2. ユーザー構築 (重複回避のため shuffle を利用)
        member_list = []
        demo_users = {}
        departments = ["営業本部", "カスタマーサクセス部", "プロダクト開発部", "人事総務部"]
        j_lasts = ["加藤", "田中", "中村", "伊藤", "小林", "高橋", "山口", "清水"]
        j_firsts = ["亮", "健太", "直樹", "芽衣", "七海", "翼"]
        e_lasts = ["Smith", "Garcia", "Kim", "Wilson"]
        e_firsts = ["Alex", "Maria", "Ji-won", "Sarah"]

        random.shuffle(j_lasts)
        random.shuffle(j_firsts)

        for i in range(50):
            email = f"demo_user_{i:02d}@example.com"
            dept = random.choice(departments)
            if i == 0:
                last, first, email = "鈴木", "ゆり", "yuri.suzuki@example.com"
                joined_at = date(2010, 4, 1)
                dept = "プロダクト開発部マネージャー"
            elif i == 1:
                last, first, email = "佐藤", "しおり", "shiori.sato@example.com"
                joined_at = date(2026, 4, 1)
                dept = "プロダクト開発部アシスタントエンジニア"
            else:
                if 2 <= i <= 6:
                    last = j_lasts[i % len(j_lasts)]
                    first = j_firsts[i % len(j_firsts)]
                elif i == 7:
                    last, first = random.choice(e_lasts), random.choice(e_firsts)
                else:
                    last, first = (
                        (random.choice(j_lasts), random.choice(j_firsts))
                        if random.random() > 0.1
                        else (random.choice(e_lasts), random.choice(e_firsts))
                    )
                joined_at = base_date - timedelta(days=random.randint(60, 500))

            user, _ = User.objects.update_or_create(
                username=email, defaults={"email": email, "last_name": last, "first_name": first}
            )
            user.set_password("password2511c")
            user.save()
            UserProfile.objects.update_or_create(
                user=user,
                defaults={
                    "organization": target_org,
                    "role": "member" if i > 0 else "admin",
                    "joined_at": joined_at,
                    "department": dept,
                },
            )
            if i > 0:
                member_list.append(user)
            if i == 1:
                demo_users["sato"] = user

        # 3. 質問データ生成 (ループを一つに統合)
        monthly_dist = {
            (2025, 11): 400,
            (2025, 12): 650,
            (2026, 1): 500,
            (2026, 2): 600,
            (2026, 3): 950,
            (2026, 4): 1100,
        }

        steps = ["詰まりタイプ選択", "誘導質問", "フリーテキスト", "質問生成", "文体調整"]
        p_types = ["terminology", "procedure", "error", "prerequisite", "understanding"]
        actions = ["manual", "search", "colleague", "trial", "none"]
        action_weights = [25, 35, 15, 15, 10]
        action_map = {
            "manual": "マニュアル確認",
            "search": "検索活用",
            "colleague": "同僚相談",
            "trial": "自己試行",
            "none": "未実施",
        }

        sato_quota = 20
        self.stdout.write("データを生成中...（約4200件想定）")

        for (y, m), total_count in monthly_dist.items():
            _, last_day = calendar.monthrange(y, m)
            for i in range(total_count):
                day = random.randint(1, last_day)
                current_date = date(y, m, day)

                # 佐藤さんの判定
                is_after_joined = current_date >= demo_users["sato"].profile.joined_at.date()
                if sato_quota > 0 and is_after_joined and random.random() < 0.05:
                    u = demo_users["sato"]
                    sato_quota -= 1
                else:
                    others = [m for m in member_list if m != demo_users["sato"]]
                    u = random.choice(others)

                # バラつきの生成
                act_key = random.choices(actions, weights=action_weights)[0]
                tried_str = (
                    f"理解度:3 / 試行:{action_map[act_key]} / @@{act_key}@@"
                    if act_key != "none"
                    else "理解度:1 / 試行:未実施 / @@none@@"
                )

                reached = steps[0]
                for s in steps:
                    if random.random() > 0.05:
                        reached = s
                    else:
                        break

                dt = timezone.make_aware(
                    datetime(y, m, day, random.randint(9, 21), random.randint(0, 59))
                )

                q = Question.objects.create(
                    organization=target_org,
                    user=u,
                    status="completed" if random.random() < 0.9 else "processing",
                    problem_type=random.choice(p_types),
                    tried=tried_str,
                    context=reached,
                    is_resolved=random.random() < 0.85,
                )
                Question.objects.filter(id=q.id).update(created_at=dt)

        self.stdout.write(
            self.style.SUCCESS(f"完了：佐藤さんのデータは {20 - sato_quota} 件生成されました。")
        )
