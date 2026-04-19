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
    help = "デモ用：時系列推移・アクションバランス・平均3週目の最終完全復旧"

    def handle(self, *args, **options):
        # 1. データのクリーンアップ
        org_name = "株式会社Aシステム"
        Question.objects.filter(organization__name=org_name).delete()
        target_org, _ = Organization.objects.get_or_create(
            name=org_name,
            defaults={"id": uuid.uuid4(), "plan": "premium", "is_active": True},
        )
        base_date = date(2026, 4, 30)

        # 2. ユーザー名簿の構築（50名）
        member_list = []
        demo_users = {}
        j_lasts = [
            "加藤",
            "田中",
            "中村",
            "伊藤",
            "小林",
            "高橋",
            "山口",
            "清水",
            "斎藤",
            "松本",
            "岡田",
            "阿部",
        ]
        j_firsts = ["亮", "健太", "直樹", "芽衣", "七海", "翼", "ゆうき", "歩", "恵子", "あかね"]
        e_lasts = ["Smith", "Garcia", "Kim", "Wilson", "Chen", "Lee"]
        e_firsts = ["Alex", "Maria", "Ji-won", "Sarah", "Wei", "Kevin"]

        for i in range(50):
            email = f"demo_user_{i:02d}@example.com"
            if i == 0:
                last, first, email = "鈴木", "ゆり", "yuri.suzuki@a-system.com"
                joined_at = base_date - timedelta(days=3650)
            elif i == 1:
                last, first, email = "佐藤", "しおり", "shiori.sato@a-system.com"
                joined_at = date(2026, 4, 1)
            else:
                joined_at = base_date - timedelta(days=random.randint(10, 32))
                last, first = (
                    (random.choice(e_lasts), random.choice(e_firsts))
                    if i <= 12
                    else (random.choice(j_lasts), random.choice(j_firsts))
                )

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
                },
            )
            if i > 0:
                member_list.append(user)
            if i == 1:
                demo_users["sato"] = user

        # 3. 質問データ生成 (2025/11 〜 2026/04)
        monthly_dist = {
            (2025, 11): 400,
            (2025, 12): 550,
            (2026, 1): 500,
            (2026, 2): 650,
            (2026, 3): 900,
            (2026, 4): 1200,
        }
        steps = ["詰まりタイプ選択", "誘導質問", "フリーテキスト", "質問生成", "文体調整"]
        p_types = ["terminology", "procedure", "error", "prerequisite", "understanding"]
        actions = ["manual", "search", "colleague", "trial", "none"]
        action_weights = [22, 22, 22, 22, 12]
        action_map = {
            "manual": "マニュアル確認",
            "search": "検索活用",
            "colleague": "同僚相談",
            "trial": "自己試行",
        }

        self.stdout.write("データを生成中...（約4200件）")

        for (y, m), total_count in monthly_dist.items():
            _, last_day = calendar.monthrange(y, m)
            sato_quota = 20 if (y, m) == (2026, 4) else 0

            for i in range(total_count):
                u = (
                    demo_users["sato"]
                    if (sato_quota > 0 and random.random() < 0.05)
                    else random.choice(member_list)
                )
                if u == demo_users["sato"]:
                    sato_quota -= 1

                # 各種バランスの設定
                reached = steps[0]
                for s in steps:
                    if random.random() > 0.1:
                        reached = s
                    else:
                        break

                act_key = random.choices(actions, weights=action_weights)[0]
                tried = (
                    "理解度:1 / 試行:未実施 / @@none@@"
                    if act_key == "none"
                    else f"理解度:3 / 試行:{action_map[act_key]} / @@{act_key}@@"
                )

                day = random.randint(1, last_day)
                dt = timezone.make_aware(
                    datetime(y, m, day, random.randint(9, 21), random.randint(0, 59))
                )

                # 確実に過去日付を刻むために .save() 後に .update() で上書きする手法
                q = Question.objects.create(
                    organization=target_org,
                    user=u,
                    status="completed" if random.random() < 0.8 else "processing",
                    problem_type=random.choice(p_types),
                    tried=tried,
                    context=reached,
                    is_resolved=random.random() < 0.8,
                )
                # bulk_createを使わず、個別にupdateを実行して created_at を強制固定
                Question.objects.filter(id=q.id).update(created_at=dt)

        self.stdout.write(self.style.SUCCESS("完了：2025/11からの時系列、全グラフのバランス調整"))
