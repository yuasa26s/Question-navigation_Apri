import { Question } from '@/types/question'
import { apiClient } from '@/lib/utils/apiClient'

/**
 * 質問詳細を取得する
 */
export const fetchQuestion = async (id: string): Promise<Question> => {
  try {
    const { data } = await apiClient(`/api/questions/${id}/`)
    return data
  } catch (error: unknown) {
    console.error('FETCH_QUESTION_FAILED', error)
    throw error
  }
}

/**
 * 解決状態（is_resolved）を更新する
 */
export const updateResolveStatus = async (
  id: string,
  isResolved: boolean,
): Promise<Question> => {
  try {
    const { data } = await apiClient(`/api/questions/${id}/resolve/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_resolved: isResolved }),
    })
    return data
  } catch (error: unknown) {
    console.error('UPDATE_RESOLVE_FAILED', error)
    throw error
  }
}
