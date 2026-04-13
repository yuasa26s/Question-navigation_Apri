import { getBaseUrl } from '@/lib/utils/api'
import { Question } from '@/types/question'

const baseUrl = getBaseUrl()

/**
 * 質問詳細を取得する
 */
export const fetchQuestion = async (id: string): Promise<Question> => {
  const res = await fetch(`${baseUrl}/api/questions/${id}/`, {
    credentials: 'include',
  })
  if (!res.ok) throw new Error('FETCH_QUESTION_FAILED')
  return res.json()
}

/**
 * 解決状態（is_resolved）を更新する
 */
export const updateResolveStatus = async (
  id: string,
  isResolved: boolean,
): Promise<Question> => {
  const res = await fetch(`${baseUrl}/api/questions/${id}/resolve/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ is_resolved: isResolved }),
  })
  if (!res.ok) throw new Error('UPDATE_RESOLVE_FAILED')
  return res.json()
}
