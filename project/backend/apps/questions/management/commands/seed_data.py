import uuid

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from apps.organizations.models import Organization
from apps.questions.models import Question
from apps.rag.models import KnowledgeDocument
from apps.users.models import UserProfile


class Command(BaseCommand):
    help = "Seed fixed data: 3 Orgs with specific roles in the primary Org"

    def handle(self, *args, **options):
        self.stdout.write("Initializing database with 3 Organizations and specific team roles...")

        # 既存データのクリーンアップ
        Question.objects.all().delete()
        KnowledgeDocument.objects.all().delete()
        UserProfile.objects.all().delete()

        # 1. 組織の作成（計3社）
        org_names = ["株式会社Aシステム", "Bテクノロジー", "Cソリューション"]
        orgs = []
        for name in org_names:
            org, _ = Organization.objects.get_or_create(
                name=name, defaults={"id": uuid.uuid4(), "plan": "premium", "is_active": True}
            )
            orgs.append(org)

        # メインでテストに使うのは Aシステム (orgs[0])
        target_org = orgs[0]

        # 2. ユーザーと詳細プロフィールの設定（Aシステム所属）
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
            user, created = User.objects.get_or_create(
                username=config["username"], defaults={"email": config["email"]}
            )
            user.set_password("password123")
            user.save()

            UserProfile.objects.get_or_create(
                user=user,
                defaults={
                    "organization": target_org,
                    "role": config["role"],
                    "department": config["dept"],
                },
            )
            users_dict[config["username"]] = user

        # 3. ナレッジドキュメント（Aシステムのマネージャーが作成）
        docs = []
        knowledges = [
            ("開発コーディング規約", "命名規則やディレクトリ構成について。"),
            ("デザインシステム基本方針", "カラーパレットと再利用について。"),
            ("Git/GitHub運用フロー", "ブランチ戦略とレビューのルール。"),
        ]
        for title, content in knowledges:
            doc = KnowledgeDocument.objects.create(
                organization=target_org,
                title=title,
                content=content,
                user=users_dict["manager_user"],
            )
            docs.append(doc)

        # 4. 質問データの作成（エンジニアとデザイナーの2人で10件）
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

        for i, text in enumerate(contexts):
            target_member = members[i % 2]

            q = Question.objects.create(
                context=text,
                user=target_member,
                organization=target_org,
                status="completed",
                generated_question=f"【{target_member.username}】{text}の社内ルールを確認したいです。",
            )
            q.knowledge_documents.add(docs[i % 3])

        self.stdout.write(
            self.style.SUCCESS(
                "Success: 3 Orgs created. A-System has 3 specialized users and 10 questions!"
            )
        )
