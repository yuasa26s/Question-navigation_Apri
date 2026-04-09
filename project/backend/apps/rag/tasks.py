import logging

from celery import shared_task
from django.db import transaction
from openai import OpenAIError

from apps.questions.models import Question

from .logic.refiner_service import RefinerService

logger = logging.getLogger(__name__)


@shared_task(
    bind=True,
    max_retries=3,  # 最大3回リトライ
    autoretry_for=(OpenAIError, Exception),  # APIエラーや予期せぬ例外でリトライ
    retry_backoff=True,  # 指数関数的バックオフ (1s, 2s, 4s...)
    retry_backoff_max=60,  # 最大待ち時間 60秒
    retry_jitter=True,  # リトライ時間の分散
)
def refine_question_task(self, question_id, tone):
    """
    Step 5: 既存の生成済み質問文を指定されたトーンにリファイニングする非同期タスク。

    Args:
        question_id (uuid): 対象となる Question モデルの ID
        tone (str): 適用するトーン (polite, casual, concise, neutral)
    """
    try:
        # 1. 対象のレコードを取得（存在しない場合は即終了）
        try:
            question = Question.objects.get(id=question_id)
        except Question.DoesNotExist:
            logger.error(f"Task aborted: Question {question_id} does not exist.")
            return f"Error: Question {question_id} not found."

        # 2. 状態を生成中(processing)に更新
        # ※ View側で更新済みであっても、安全のためにここでも確実にセット
        question.status = "processing"
        question.save(update_fields=["status"])

        # 3. 内部ロジック (RefinerService) の実行
        refiner = RefinerService()
        result = refiner.run_refinement(
            prev_q_text=question.generated_question,
            prev_ref_text=question.generated_reference,
            tone=tone,
        )

        # ロジック内部でエラーが返却された場合のハンドリング
        if "error" in result:
            raise Exception(f"Refiner Logic Error: {result['error']}")

        # 4. DB更新（generated_question の上書きと、ステータスの完了化）
        with transaction.atomic():
            question.generated_question = result["generated_question"]
            question.status = "completed"
            # 成功した場合はエラーメッセージをクリア
            question.error_message = None
            question.save(
                update_fields=["generated_question", "status", "error_message", "updated_at"]
            )

        return f"Success: Question {question_id} refined to {tone}."

    except Exception as exc:
        # 5. 失敗時の記録
        # 全てのリトライが失敗したか、致命的なエラーの場合に DB へ理由を刻む
        logger.error(f"Refine task failed for {question_id}: {exc}")

        try:
            # 別トランザクションでエラー状態を保存
            target_q = Question.objects.get(id=question_id)
            target_q.status = "failed"
            target_q.error_message = str(exc)[:1000]  # 長すぎるエラーをカット
            target_q.save(update_fields=["status", "error_message", "updated_at"])
        except Exception as db_err:
            logger.error(f"Critical: Could not save error status to DB: {db_err}")

        # autoretry_for により、ここで例外を再送出(raise)すると自動リトライが走る
        raise exc
