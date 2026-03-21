import { Question } from '@/types/question'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function getQuestion(id: string): Promise<Question> {
  const res = await fetch(`${API_URL}/api/questions/${id}/`, {
    cache: 'no-store', // 常に最新のデータを取得
  })

  if (!res.ok) {
    throw new Error('Failed to fetch question')
  }

  return res.json()
}
