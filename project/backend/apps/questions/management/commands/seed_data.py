import uuid

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from apps.organizations.models import Organization
from apps.questions.models import Question
from apps.rag.models import KnowledgeDocument
from apps.users.models import UserProfile


class Command(BaseCommand):
    help = "Seed/Sync fixed data: 3 Orgs and specific team roles without wiping manual data"

    def handle(self, *args, **options):
        self.stdout.write("Synchronizing database with base Organizations and team roles...")

        # 1. 組織の作成・同期
        org_names = ["株式会社Aシステム", "Bテクノロジー", "Cソリューション"]
        orgs = []
        for name in org_names:
            # get_or_create で ID を固定しつつ、既存なら取得、なければ新規作成
            # defaults に uuid.uuid4() を入れることで、新規作成時のみ実行されます
            org, _ = Organization.objects.get_or_create(
                name=name,
                defaults={
                    "id": uuid.uuid4(),  # ここで使用するため import uuid は必須
                    "plan": "premium",
                    "is_active": True,
                },
            )
            orgs.append(org)

        target_org = orgs[0]

        # Django標準のUserに、業務固有の属性（組織、役職）を持つProfileを紐付け
        # 2. ユーザーと詳細プロフィールの設定
        user_configs = [
            {
                "username": "manager_user",
                "role": "admin",
                "dept": "開発部マネージャー",
                "email": "manager@example.com",
            },
            {
                "username": "assistant_eng",
                "role": "member",
                "dept": "開発部アシスタントエンジニア",
                "email": "assistant@example.com",
            },
            {
                "username": "uiux_designer",
                "role": "member",
                "dept": "開発部UI・UXデザイナー",
                "email": "designer@example.com",
            },
        ]

        users_dict = {}
        for config in user_configs:
            # manager_user は管理画面もデータ操作も全部OKにする
            is_manager = config["username"] == "manager_user"
            # Userの同期
            user, _ = User.objects.update_or_create(
                username=config["username"],
                defaults={
                    "email": config["email"],
                    "is_staff": is_manager,  # 管理画面へのログイン許可
                    "is_superuser": is_manager,  # 全データの操作権限
                },
            )
            user.set_password("password2511c")
            user.save()

            # Profileの同期
            UserProfile.objects.update_or_create(
                user=user,
                defaults={
                    "organization": target_org,
                    "role": config["role"],
                    "department": config["dept"],
                },
            )
            users_dict[config["username"]] = user

        # 3. ナレッジドキュメント（初回作成のみ）
        docs = []
        knowledges = [
            ("開発コーディング規約", "命名規則やディレクトリ構成について。"),
            ("デザインシステム基本方針", "カラーパレットと再利用について。"),
            ("Git/GitHub運用フロー", "ブランチ戦略とレビューのルール。"),
        ]
        for title, content in knowledges:
            doc, _ = KnowledgeDocument.objects.get_or_create(
                title=title,
                organization=target_org,
                defaults={"content": content, "user": users_dict["manager_user"]},
            )
            docs.append(doc)

        # 4. サンプル質問データの作成
        contexts = [
            "APIの命名規則",
            "ボタンの共通化",
            "PRのテンプレート",
            "環境構築手順",
            "カラー定数の定義",
            "docker-composeエラー",
            "コンポーネントの粒度",
            "デプロイコマンド",
            "アイコンの書き出し",
            "huskyの設定",
        ]

        members = [users_dict["assistant_eng"], users_dict["uiux_designer"]]

        created_count = 0
        for i, text in enumerate(contexts):
            target_member = members[i % 2]

            q, created = Question.objects.get_or_create(
                context=text,
                user=target_member,
                organization=target_org,
                defaults={
                    "status": "completed",
                    "generated_question": f"【{target_member.username}】{text}の社内ルールを確認したいです。",
                },
            )
            if created:
                # 既存データには add しない（重複防止）
                q.knowledge_documents.add(docs[i % 3])
                created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Sync Success: Base users/orgs updated. {created_count} new questions added."
            )
        )
