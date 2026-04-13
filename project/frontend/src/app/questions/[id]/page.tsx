'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import ActionButton from '@/features/question/components/flow/ActionButton'
import Header from '@/features/question/components/flow/Header'
import { getBaseUrl } from '@/lib/utils/api'
import { Question } from '@/types/question'
import { useQuestionResolve } from '@/features/question/useQuestionResolve'

export default function QuestionPage() {
  const params = useParams()
  const questionId = params.id
  const [question, setQuestion] = useState<Question | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { handleResolve, isResolving } = useQuestionResolve()

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const baseUrl = getBaseUrl()
        const res = await fetch(`${baseUrl}/api/questions/${questionId}/`, {
          credentials: 'include',
        })
        if (!res.ok) throw new Error('FETCH_ERROR')

        const data: Question = await res.json()
        setQuestion(data)
      } catch (err) {
        console.error('Failed to fetch question:', err)
      } finally {
        setIsLoading(false)
      }
    }

    if (questionId) fetchQuestion()
  }, [questionId])

  if (isLoading)
    return (
      <div className="p-8 text-center">
        🤖 生成した回答を読み込んでいます...
      </div>
    )
  if (!question)
    return <div className="p-8 text-center">データが見つかりませんでした</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* ヘッダー */}
      <Header title="Step 4：🤖 質問の骨格を自動生成しました" />

      {/* 説明テキスト */}
      <div className="mb-8 mt-10 text-center">
        <p className="text-lg font-bold">
          あなたが整理した内容と、関連するナレッジをもとに
        </p>
        <p className="text-lg font-bold">
          関連情報まとめと質問文を作成しています。
        </p>
        <p className="text-lg font-bold">
          必要に応じて編集できますが、このままでも十分伝わる質問になっています。
        </p>
      </div>

      <div className="mx-auto w-full max-w-xl">
        {/* 関連情報まとめ */}
        <p className="mb-4 cursor-pointer text-center font-bold text-blue-800">
          関連情報まとめ
        </p>

        {/* 仮説ボックス */}
        <div className="mb-4 whitespace-pre-wrap rounded-lg border border-gray-300 bg-white p-4 text-left">
          {/* バックエンドの generated_reference を表示 */}
          {question.generated_reference ||
            '関連する社内資料を特定できませんでした。'}
        </div>

        {/* ボタン2つ */}
        <div className="mb-6 flex justify-end gap-4">
          <ActionButton
            label="入力内容を見直し再検索する"
            href="/questions/input"
            className="w-45 flex items-center justify-center bg-gray-200 px-4 py-3 text-sm"
          />
          <button
            onClick={() => handleResolve(question.id)}
            disabled={isResolving}
            className="w-45 flex items-center justify-center rounded-lg bg-green-300 px-4 py-3 font-bold transition-all hover:opacity-80 active:scale-95 disabled:bg-gray-300"
          >
            <p className="text-lg font-bold">
              {isResolving ? '更新中...' : '解決した！'}
            </p>
          </button>
        </div>

        {/* 質問文エリア */}
        <div className="mb-4 rounded-lg border border-gray-300 bg-white p-4">
          <textarea
            className="h-70 w-full resize-none text-sm leading-relaxed outline-none"
            value={question.generated_question || ''}
            onChange={(e) =>
              setQuestion({ ...question, generated_question: e.target.value })
            }
          />
        </div>

        {/* 下部ボタン3つ */}
        <div className="flex justify-center gap-4">
          <Link
            href="/home"
            className="w-40 rounded-lg bg-yellow-200 px-6 py-6 text-center text-sm"
          >
            <p className="text-xl font-bold">先輩に聞く</p>
            <p className="text-sm">Slackに送る</p>
          </Link>
          <ActionButton
            label="別の困りごとを整理する"
            href="/home"
            className="w-40 bg-gray-200 px-6 py-6"
          />
          <ActionButton
            label="ダッシュボードを見る"
            href="/dashboard"
            className="w-40 bg-green-300 px-6 py-6"
          />
        </div>
      </div>
    </div>
  )
}
