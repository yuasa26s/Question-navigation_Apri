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
        """
        1. 検索を実行し、KnowledgeDocument の QuerySet を返す
        """
        query_vector = self.embeddings.embed_query(f"query: {query_text}")

        return (
            KnowledgeDocument.objects.filter(organization_id=organization_id)
            .annotate(distance=CosineDistance("embedding", query_vector))
            .order_by("distance")[:limit]
        )

    def generate_question_text(self, user_context, tried_text, reference_documents):
        """
        2. OPENAIを使って最終的な質問文を生成する
        """
        # ナレッジをテキストにまとめる
        context_str = "\n".join([f"- {doc.content}" for doc in reference_documents])

        prompt = f"""
あなたはIT企業のサポートエンジニアです。
以下の【ナレッジ】を参考に、ユーザーの【相談内容】と【試したこと】を整理して、
「何が起きていて、何を知りたいのか」が明確な質問文を作成してください。

【ナレッジ】
{context_str}

【相談内容】
{user_context}

【試したこと】
{tried_text}

出力は「最終的な質問文」のみを返してください。
"""

        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini", messages=[{"role": "user", "content": prompt}]
            )
            return response.choices[0].message.content

        except Exception as e:
            # 403エラーなどが出た場合に原因を特定しやすくする
            return f"生成エラー（モデル制限の可能性があります）: {str(e)}"
