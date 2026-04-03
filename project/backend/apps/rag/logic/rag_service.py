from django.conf import settings
from langchain_huggingface import HuggingFaceEmbeddings
from openai import OpenAI
from pgvector.django import CosineDistance

from ..models import KnowledgeDocument


class RagService:
    def __init__(self):
        self.embeddings = HuggingFaceEmbeddings(
            model_name="intfloat/multilingual-e5-base", cache_folder="/app/.model_cache"
        )
        self.openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)

    def search_relevant_documents(self, query_text, organization_id, limit=3):
        query_vector = self.embeddings.embed_query(f"query: {query_text}")
        return (
            KnowledgeDocument.objects.filter(organization_id=organization_id)
            .annotate(distance=CosineDistance("embedding", query_vector))
            .order_by("distance")[:limit]
        )

    def generate_question_text(self, problem_type, tried, context, reference_documents):
        # ナレッジをテキストにまとめる
        context_str = "\n".join([f"- {doc.content}" for doc in reference_documents])

        # 精度向上のためのプロンプト調整：
        # 1. 役割（メンター）の徹底 2. 出力項目の固定 3. 空情報の扱い
        prompt = f"""
あなたはIT企業の新人（エンジニア/デザイナー）を導く優秀なシニアメンターです。
新人の曖昧な相談を、上司が即座に判断できるプロフェッショナルな報告形式（質問の骨格）に変換してください。

【ナレッジ（過去の事例や仕様）】
{context_str if context_str else "関連するナレッジは見つかりませんでした。"}

【ユーザー入力】
- 詰まりタイプ: {problem_type}
- 相談内容: {context}
- 試したこと: {tried}

---
【出力ルール】
1. 回答は必ず以下のJSON形式で出力してください。
2. 絵文字や特殊記号は一切含めないでください。
3. reference項目は「80文字以内」で、ナレッジに基づいた分析を記述してください。
4. question項目は全体で「300文字以内」に収めてください。
5. question項目内の「【試したこと】」セクションでは、ユーザーが実行した複数のアクションを、
   箇条書き形式（・項目1\n・項目2）で分かりやすく整理してください。
6. 各項目内は適切に改行(\\n)を入れてください。
7. JSON以外のテキスト（「承知しました」等）は一切含めないでください。

{{
  "reference": "【仮説】（ナレッジを元にした分析を一言。ナレッジがない場合は一般的なベストプラクティスを提示）",
  "question": "【現況】（何が起きているか）\\n【困っている点】（ボトルネック）\\n【試したこと】（手順の整理）\\n【仮説】（原因の推測）\\n（参考：関連するナレッジのタイトルやキーワードがあれば記述）"
}}

"""

        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
            )

            import json

            res_json = json.loads(response.choices[0].message.content)

            return {
                "generated_reference": res_json.get("reference", ""),
                "generated_question": res_json.get("question", ""),
            }

        except Exception as e:
            return {
                "generated_reference": f"生成エラーが発生しました: {str(e)}",
                "generated_question": "エラーのため生成できませんでした。時間をおいて再度お試しください。",
            }
