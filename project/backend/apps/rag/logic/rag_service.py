import json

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

    def update_all_embeddings(self):
        target_docs = KnowledgeDocument.objects.filter(embedding__isnull=True)
        for doc in target_docs:
            # passage: E5モデルはプレフィックスを付ける
            doc.embedding = self.embeddings.embed_query(f"passage: {doc.content}")
            doc.save()
        return f"{target_docs.count()}件を処理しました"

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
        # 試したことが空の場合のデフォルト処理
        tried_display = tried if tried else "（未着手・何から手をつければよいか分からない状態）"

        # 精度向上のためのプロンプト調整：
        # 1. 役割（メンター）の徹底 2. 出力項目の固定 3. 空情報の扱い
        prompt = f"""
あなたはIT企業の新人（エンジニア/デザイナー）を導く優秀なシニアメンターです。
新人の曖昧な相談を、上司が即座に提示された情報だけで判断できるプロフェッショナルな報告形式（質問の骨格）に変換するのがあなたの使命です。
入力が抽象的な場合でも、選択された『詰まりタイプ』や提供された『ナレッジ』から推測される一般的なトラブル事例を元に、具体的かつ論理的な【現況】と【仮説】を構成してください。

【ナレッジ（過去の事例や仕様）】
{context_str if context_str else "関連するナレッジは見つかりませんでした。"}

【ユーザー入力】
- 詰まりタイプ: {problem_type}
- 相談内容: {context}
- 試したこと: {tried_display}

---
【出力ルール】
1. 回答は必ず以下のJSON形式で出力してください。
2. 絵文字や特殊記号は一切含めないでください。
3. 日本語以外の言語（英語など）で回答しないでください。
4. reference項目は「80文字以内」で、ナレッジに基づいた分析を記述してください。
5. ユーザーの入力内容に基づき、シニアメンターとして論理的かつ構造的な質問文を作成してください。 入力内容にない事実を勝手に創作してはいけません。 もし情報が不足している場合は、推測で埋めるのではなく、「仮説」や「参考」の項目で提示してください。
6. 【重要】ユーザーが「未着手」の場合は、reference項目およびquestion内の【仮説】セクションにて、責めるのではなく「まず何を確認すべきか」の具体的な第一歩をアドバイスとして含めてください。
7. question項目内の「【試したこと】」セクションは、実行済みの内容があれば必ず箇条書き形式（・項目1\\n・項目2）で出力してください。文章でまとめないでください。未着手の場合は「現時点では未着手です」と簡潔に述べてください。
8. question項目は全体で300文字以内に収めてください。
9. 各項目内は適切に改行(\\n)を入れてください。
10. JSONの文字列内では、改行が必要な箇所に必ず '\n' を含め、適切なJSONエスケープを行ってください。
11. JSON以外のテキスト（「承知しました」等）は一切含めないでください。

{{
  "reference": "【仮説】（分析、または未着手時の最初のアドバイスを一言）",
  "question": "【現況】...\\n【困っている点】...\\n【試したこと】\\n・（アクション1）\\n・（アクション2）\\n【仮説】（原因の推測、または次に確認すべき事項のアドバイス）...\\n（参考：...）"
}}

"""

        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
            )

            res_json = json.loads(response.choices[0].message.content)

            return {
                "reference": res_json.get("reference", ""),
                "question": res_json.get("question", ""),
                "document_ids": [doc.id for doc in reference_documents],
            }

        except Exception as e:
            return {
                "reference": f"生成エラーが発生しました: {str(e)}",
                "question": "エラーのため生成できませんでした。時間をおいて再度お試しください。",
            }
