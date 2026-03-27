from django.conf import settings
from openai import OpenAI


class RagService:
    def __init__(self):
        # settings.OPENAI_API_KEY が .env から正しく読めている前提
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = "text-embedding-ada-002"

    def get_embedding(self, text: str):
        text = text.replace("\n", " ")
        # v1.x 系の呼び出し方
        response = self.client.embeddings.create(input=[text], model=self.model)
        return response.data[0].embedding
