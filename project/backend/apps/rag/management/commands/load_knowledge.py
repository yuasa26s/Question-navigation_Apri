from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from apps.organizations.models import Organization
from apps.rag.logic.rag_service import RagService
from apps.rag.models import KnowledgeDocument


class Command(BaseCommand):
    help = "ナレッジを投入し、即座にベクトル化（埋め込み）を行います"

    def handle(self, *args, **options):
        # 組織の取得（株式会社Aシステムを優先）
        org = (
            Organization.objects.filter(name="株式会社Aシステム").first()
            or Organization.objects.first()
        )
        # 管理者の取得（adminペルソナ鈴木ゆりさんを優先）
        admin_user = (
            User.objects.filter(username="yuri.suzuki@a-system.com").first()
            or User.objects.filter(is_superuser=True).first()
        )

        if not org:
            self.stdout.write(self.style.ERROR("組織が見つかりません。"))
            return

        # 1. データ投入
        knowledges = [
            {
                "title": "Docker: コンテナが正常に起動しない場合の対処",
                "content": "コンテナの起動に失敗する場合は、一度 docker compose down -v を実行して、ボリュームを含めて削除してから再起動を試みてください。古いキャッシュが原因でエラーが発生しているケースが多く見られます。",
            },
            {
                "title": "Docker: イメージの更新（Pull）の重要性",
                "content": "開発環境の更新があった際は docker compose pull を忘れないようにしてください。イメージが古いまま作業を続けると、他のメンバーと環境が乖離し、原因不明のエラーを招く恐れがあります。",
            },
            {
                "title": "Docker: Appleシリコン（M1/M2/M3）Macの対応",
                "content": "Appleシリコン搭載のMacを利用している場合、特定のイメージでエラーが出ることがあります。その際は docker-compose.yml に platform: linux/amd64 の指定が必要な場合があるため、チームのドキュメントを確認してください。",
            },
            {
                "title": "Docker: DB接続時のホスト名指定ルール",
                "content": "コンテナ内からデータベースに接続する際、ホスト名には localhost ではなく、Docker内のサービス名（例：db）を使用するのが弊社のルールです。接続設定を今一度確認してみてください。",
            },
            {
                "title": "Git: コンフリクト（競合）への対応フロー",
                "content": "コンフリクトを防ぐため、プルリクエストを作成する前に必ず git pull origin main を自身のブランチに取り込み、手元で競合を解消した状態でプッシュするよう心がけてください。",
            },
            {
                "title": "Git: コミットメッセージのプレフィックス指定",
                "content": "弊社ではコミットメッセージの先頭に feat: や fix: といったプレフィックスを付与するルールを採用しています。これがないと自動チェックで差し戻されることがあるため、注意してください。",
            },
            {
                "title": "Git: .env等の不要なファイルのプッシュ禁止",
                "content": ".env ファイルや node_modules ディレクトリなどは、セキュリティや環境汚染の観点からプッシュ厳禁です。必ず .gitignore の設定を確認し、不要なファイルが含まれていないかチェックしてください。",
            },
            # --- カテゴリ：用語集（新人向け） ---
            {
                "title": "用語：本番環境（Production）",
                "content": "ユーザーが実際に利用している環境のこと。不用意な操作はサービス停止を招くため、必ず作業手順書を作成し、ダブルチェック体制で臨むこと。",
            },
            {
                "title": "用語：ステージング環境（Staging）",
                "content": "本番公開直前に、本番と同等のデータを使って最終確認を行う環境。リリース判定の基準となる。",
            },
            {
                "title": "用語：デプロイ（Deploy）",
                "content": "開発したコードをサーバーに反映し、利用可能な状態にすること。弊社ではCI/CDツールにより自動化されている。",
            },
            {
                "title": "用語：マージ（Merge）",
                "content": "個人の開発ブランチを、共通の親ブランチ（main等）に統合すること。必ずレビューとテストを通過させる必要がある。",
            },
            {
                "title": "用語：レガシーコード",
                "content": "テストコードがない、あるいは仕様が不明文化した古いコード。修正時は影響範囲の特定を最優先すること。",
            },
            {
                "title": "用語：N+1問題",
                "content": "ループ内でSQLを発行し、パフォーマンスが著しく低下する現象。Djangoではselect_relatedやprefetch_relatedで解決する。",
            },
            {
                "title": "用語：冪等性（べきとうせい）",
                "content": "ある操作を何回行っても、結果が同じになる性質。APIの再試行やスクリプト作成時に意識すべき重要概念。",
            },
            # --- カテゴリ：環境構築・Docker ---
            {
                "title": "Docker: コンテナのログ確認",
                "content": "動作不良時は docker compose logs -f [サービス名] でリアルタイムログを確認すること。エラーメッセージに解決のヒントがある。",
            },
            {
                "title": "Docker: キャッシュを使わないビルド",
                "content": "パッケージ追加が反映されない場合、docker compose build --no-cache を実行してキャッシュを無視して再構築する。",
            },
            {
                "title": "Docker: ネットワークの疎通確認",
                "content": "コンテナ間接続でエラーが出る場合、docker network inspect で同じネットワークに所属しているか確認。",
            },
            {
                "title": "Mac: ホストOSとのポート競合",
                "content": "コンテナ起動時に「Port already in use」と出たら、ホスト側で既に同じポート（例: 8000）を使っているプロセスを kill する。",
            },
            # --- カテゴリ：Git・開発フロー ---
            {
                "title": "Git: ブランチ作成の命名規則",
                "content": "弊社ルール：feat/課題番号-概要, fix/課題番号-概要, docs/概要。分かりやすいブランチ名はレビューの効率を上げる。",
            },
            {
                "title": "Git: コミット粒度",
                "content": "1コミット1機能。複数の修正を混ぜないこと。差分が分かりやすくなり、不具合時の切り戻し（revert）が容易になる。",
            },
            {
                "title": "Git: プルリクエスト（PR）の記述",
                "content": "PRには必ず「何をしたか」「なぜしたか」「動作確認の結果（キャプチャ等）」を記載すること。レビュアーの負担を減らす。",
            },
            {
                "title": "Git: stash（一時退避）の活用",
                "content": "作業中に緊急の修正依頼が来た場合、git stash で現在の変更を一時保存し、別のブランチへ切り替える。",
            },
            {
                "title": "Git: rebase vs merge",
                "content": "コミット履歴を綺麗に保つため、最新のmainを取り込む際は git rebase origin/main を推奨している。",
            },
            # --- カテゴリ：Django・Python ---
            {
                "title": "Django: migrationの競合",
                "content": "複数人でmigrationを作成して衝突した場合、makemigrations --merge で解消する。本番反映前に必ずローカルでテストすること。",
            },
            {
                "title": "Django: settings.pyの秘密情報",
                "content": "APIキーやパスワードを settings.py に直書きしない。必ず .env ファイルに定義し、env() 関数経由で読み込む。",
            },
            {
                "title": "Django: QuerySetの評価タイミング",
                "content": "QuerySetは遅延評価される。list()化やループ時まで実行されないことを理解し、不要なSQL発行を避ける。",
            },
            {
                "title": "Python: 型ヒントの付与",
                "content": "関数の引数と戻り値には必ず型ヒントを付ける。VSCode等のエディタ支援が効き、実行前エラーを激減できる。",
            },
            # --- カテゴリ：フロントエンド・Next.js ---
            {
                "title": "Next.js: Hydration Errorの原因",
                "content": "サーバーとクライアントでレンダリング結果が異なる場合に発生する。ブラウザ特有の window オブジェクトを useEffect 外で使っていないか確認。",
            },
            {
                "title": "Next.js: 環境変数のプレフィックス",
                "content": "ブラウザ側で使いたい環境変数には必ず NEXT_PUBLIC_ を先頭に付けること。それ以外はセキュリティのためサーバー側のみで保持される。",
            },
            {
                "title": "React: 不要な再レンダリング防止",
                "content": "重い計算処理は useMemo、関数は useCallback でラップして、コンポーネントの無駄な描画を抑制する。",
            },
            # --- カテゴリ：セキュリティ・運用 ---
            {
                "title": "セキュリティ：機密情報の扱い",
                "content": "Slackやメールで平文のパスワードを送信しない。1Password等の共有管理ツールを使用すること。",
            },
            {
                "title": "保守：監視アラートへの対応",
                "content": "システムエラーが発生しSlackに通知が飛んだ場合、まず自分の担当範囲か確認し、一次対応（状況報告）を即座に行う。",
            },
            {
                "title": "保守：バックアップの重要性",
                "content": "DBのデータ操作を行う際は、必ず操作直前にスナップショット（バックアップ）を保存し、いつでも復旧できる状態にする。",
            },
            # --- カテゴリ：ソフトスキル・お作法 ---
            {
                "title": "質問：15分ルール",
                "content": "自力で調べて15分経っても解決しない場合は、詰まっている内容・試したことを整理して、メンターやチームに質問すること。",
            },
            {
                "title": "レビュー：指摘への向き合い方",
                "content": "コードレビューでの指摘は「人格」ではなく「コード」へのアドバイス。感謝を持って対応し、議論が必要なら論理的に説明する。",
            },
            {
                "title": "ドキュメント：Wikiの更新",
                "content": "仕様変更があった際は、コードだけでなく関係するWikiやREADMEも必ず更新し、情報の鮮度を保つ。",
            },
            {
                "title": "Slack: メンションの使い分け",
                "content": "急ぎでない場合は個人メンション、緊急時や全体周知は @here や @channel を適切に使い分けること。",
            },
            {
                "title": "開発：DRY原則（Don't Repeat Yourself）",
                "content": "同じコードを重複して書かないこと。共通化することで修正漏れを防ぎ、メンテナンス性を高めることができる。",
            },
        ]

        for data in knowledges:
            KnowledgeDocument.objects.update_or_create(
                organization=org,
                title=data["title"],
                defaults={"user": admin_user, "content": data["content"]},
            )

        self.stdout.write(self.style.SUCCESS("--- データの投入/更新が完了しました ---"))

        # 2. 未ベクトル化データの検出と一括変換
        self.stdout.write("未変換ナレッジのベクトル化（Embedding）を開始します...")
        try:
            rag_service = RagService()
            result_message = rag_service.update_all_embeddings()
            self.stdout.write(self.style.SUCCESS(f"結果: {result_message}"))
            self.stdout.write(self.style.SUCCESS("全てのナレッジが検索可能な状態になりました！"))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"ベクトル化に失敗しました: {str(e)}"))
            self.stdout.write(
                self.style.WARNING(
                    "HuggingFaceモデルの初回ダウンロードに時間がかかっている可能性があります。"
                )
            )
