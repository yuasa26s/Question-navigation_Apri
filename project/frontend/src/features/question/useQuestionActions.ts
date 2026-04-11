import { useRouter } from 'next/navigation'
import { useQuestionStore } from '@/features/question/store/useQuestionStore'
import { getBaseUrl } from '@/lib/utils/api'
import { useState } from 'react'

export const useQuestionActions = () => {
  const router = useRouter()
  const { problem_type, tried, context } = useQuestionStore()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const saveAndGenerate = async () => {
    if (context.length < 10) {
      alert(
        'もう少し詳しく書くと、より良い回答が得られます。10文字以上を目安に入力してみましょう！',
      )
      return
    }

    setIsSubmitting(true)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30秒でタイムアウト

    try {
      const baseUrl = getBaseUrl()

      // --- ステップ1: 保存 ---
      const saveRes = await fetch(`${baseUrl}/api/questions/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ problem_type, tried, context }),
        signal: controller.signal,
      })

      if (!saveRes.ok) throw new Error('SAVE_FAILED')

      const savedData = await saveRes.json()
      const questionId = savedData.id

      // --- ステップ2: 生成開始 ---
      const genRes = await fetch(
        `${baseUrl}/api/questions/${questionId}/generate/`,
        {
          method: 'POST',
          credentials: 'include',
        },
      )

      if (!genRes.ok) {
        // バックエンドからエラー詳細が取れる場合の処理
        const errorData = await genRes.json().catch(() => ({}))
        if (errorData.error_code === 'no_relevant_docs')
          throw new Error('NO_RELEVANT_DOCS')
        throw new Error('GEN_FAILED')
      }

      // --- ステップ3: 成功時 ---
      clearTimeout(timeoutId)
      router.push(`/questions/${questionId}`)
    } catch (error: unknown) {
      console.error('Error:', error)
      setIsSubmitting(false)

      // エラーメッセージの出し分け
      if (error instanceof Error && error.name === 'AbortError') {
        alert(
          '【タイムアウト】\n通信に時間がかかりすぎています。ネットワーク環境を確認してください。',
        )
      } else if (error instanceof Error && error.message === 'SAVE_FAILED') {
        alert(
          '【保存エラー】\nデータの保存に失敗しました。ログイン状態を確認してください。',
        )
      } else if (
        error instanceof Error &&
        error.message === 'NO_RELEVANT_DOCS'
      ) {
        if (
          confirm(
            '【検索エラー】\n関連する社内マニュアルが見つかりませんでした。\n入力内容をもう少し詳しくして再入力してみませんか？',
          )
        ) {
          router.push('/questions/input')
        }
      } else {
        // すべての予期せぬエラー（システムエラー）
        alert(
          '【システムエラー】\n予期せぬエラーが発生しました。管理者へ通知しました。',
        )
        router.push('/questions/dashboard')
      }
    } finally {
      clearTimeout(timeoutId)
    }
  }

  return { saveAndGenerate, isSubmitting }
}
