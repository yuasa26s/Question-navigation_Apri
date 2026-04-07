import json

from django.conf import settings
from openai import OpenAI

from ..constants.prompts import BASE_REFINER_PROMPT, TONE_PROMPTS


class RefinerService:
    def __init__(self):
        self.openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)

    def run_refinement(self, prev_q_text, prev_ref_text, tone="polite"):
        """
        既存の生成済みテキストを受け取り、トーンだけを調整する
        """
        tone_instruction = TONE_PROMPTS.get(tone, TONE_PROMPTS["polite"])

        prompt = BASE_REFINER_PROMPT.format(
            generated_question=prev_q_text,
            generated_reference=prev_ref_text,
            tone_instruction=tone_instruction,
        )

        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
            )

            res_json = json.loads(response.choices[0].message.content)

            return {
                "generated_reference": res_json.get(
                    "reference", prev_ref_text
                ),  # 万が一空なら前回値を維持
                "generated_question": res_json.get("question", ""),
            }

        except Exception as e:
            # ロジック内部でのエラーハンドリング
            return {
                "error": str(e),
                "generated_reference": prev_ref_text,
                "generated_question": "エラーが発生したため、文体調整に失敗しました。",
            }
