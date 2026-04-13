import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateResolveStatus } from './questionApi'

export const useQuestionResolve = () => {
  const router = useRouter()
  const [isResolving, setIsResolving] = useState(false)

  const handleResolve = async (questionId: string) => {
    if (!confirm('この質問を解決済みにしますか？')) return

    setIsResolving(true)
    try {
      await updateResolveStatus(questionId, true)
      // 成功したらダッシュボードへ
      router.push('/questions/dashboard')
    } catch (error) {
      console.error('Resolve Error:', error)
      alert('解決状態の更新に失敗しました。')
    } finally {
      setIsResolving(false)
    }
  }

  return { handleResolve, isResolving }
}
