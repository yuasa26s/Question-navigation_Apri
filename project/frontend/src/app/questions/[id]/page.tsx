'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import ActionButton from '@/features/question/components/flow/ActionButton'
import Header from '@/features/question/components/flow/Header'
import { getBaseUrl } from '@/lib/utils/api'
import { Question } from '@/types/question'
import { useQuestionResolve } from '@/features/question/useQuestionResolve'
import ToneSelector from '@/features/question/components/flow/ToneSelector'

export default function QuestionPage() {
  const params = useParams()
  const questionId = params.id
  const [question, setQuestion] = useState<Question | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefining, setIsRefining] = useState(false)

  const { handleResolve, isResolving } = useQuestionResolve()

  const handleToneChange = async (tone: string) => {
    setIsRefining(true)
    try {
      const baseUrl = getBaseUrl()

      // 1. 文体変更の依頼を出す (Celeryタスクを起動)
      const res = await fetch(
        `${baseUrl}/api/questions/${questionId}/refine/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tone: tone }),
          credentials: 'include',
        },
      )

      if (!res.ok) throw new Error('Regenerate request failed')

      // 2. ポーリング処理：バックエンドの STATUS_CHOICES に基づいて判定
      let pollCount = 0
      const maxPolls = 20 // 3秒間隔 × 20回 = 最大60秒（Celeryのリトライ待ち時間も考慮）

      const poll = async () => {
        if (pollCount >= maxPolls) {
          console.error('Timeout: AI generation took too long')
          setIsRefining(false)
          return
        }

        try {
          const checkRes = await fetch(
            `${baseUrl}/api/questions/${questionId}/`,
            {
              credentials: 'include',
            },
          )
          const data: Question = await checkRes.json()

          // バックエンドのステータスに応じた分岐
          switch (data.status) {
            case 'completed': // "成功"
              setQuestion(data)
              setIsRefining(false)
              break
            case 'failed': // "失敗"
              console.error('Backend generation failed:', data.error_message)
              setIsRefining(false)
              break
            case 'processing': // "生成中"
            case 'draft': // "入力済" (念のため)
            default:
              pollCount++
              setTimeout(poll, 3000) // 3秒後に再試行
              break
          }
        } catch (pollErr) {
          console.error('Polling error:', pollErr)
          setIsRefining(false)
        }
      }

      // 202 Accepted を受け取ったらポーリング開始
      if (res.status === 202) {
        poll()
      } else {
        // 即時返ってきた場合（バックエンドの仕様変更への備え）
        const newData = await res.json()
        setQuestion(newData)
        setIsRefining(false)
      }
    } catch (err) {
      console.error('再生成に失敗しました:', err)
      setIsRefining(false)
    }
  }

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
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
          <p className="font-bold text-gray-500">
            🤖 質問の骨格を読み込んでいます...
          </p>
        </div>
      </div>
    )
  if (!question)
    return <div className="p-8 text-center">データが見つかりませんでした</div>

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto w-full max-w-[1000px]">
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
              label={`入力内容を見直し\n再検索する`}
              href="/questions/input"
              className="h-16 w-40 bg-gray-200 py-4 text-[12px] font-bold text-gray-700 transition-all hover:bg-gray-100"
            />
            <button
              onClick={() => handleResolve(question.id)}
              disabled={isResolving}
              className="h-16 w-40 rounded-lg bg-green-200 py-4 text-[12px] font-bold text-gray-800 shadow-sm transition-all hover:bg-[#9FFFAB]"
            >
              <p className="text-lg font-bold">
                {isResolving ? '更新中...' : '解決した！'}
              </p>
            </button>
          </div>

          <p className="mb-4 cursor-pointer text-center font-bold">
            関連情報まとめを読んでも解決しない場合は先輩に質問しよう！
          </p>

          <div className="flex flex-col overflow-hidden border border-gray-200 bg-white shadow-sm">
            {/* 操作ヘッダー：ここにメニューを置くことで本文と分離 */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${isRefining ? 'animate-ping bg-blue-500' : 'bg-blue-400'}`}
                ></span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  {isRefining ? 'AI Thinking...' : 'AI Generated'}
                </span>
              </div>
              <div className="relative h-8 w-52">
                <ToneSelector
                  onSelect={handleToneChange}
                  disabled={isRefining}
                />
              </div>
            </div>

            {/* 質問文エリア：ここだけがスクロールする */}
            <div className="relative">
              <textarea
                className="scrollbar-thin scrollbar-thumb-gray-200 h-80 w-full resize-none p-6 text-[15px] leading-relaxed text-gray-800 outline-none focus:ring-0"
                value={question.generated_question || ''}
                disabled={isRefining}
                onChange={(e) =>
                  setQuestion({
                    ...question,
                    generated_question: e.target.value,
                  })
                }
              />
              {/* ローディングオーバーレイ：isRefining が true の時だけ出す */}
              {isRefining && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 backdrop-blur-[1px]">
                  <div className="mb-2 h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                  <p className="text-xs font-bold text-blue-600">
                    文体を再構成しています...
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 下部ボタン3つ */}
        <div className="mt-8 flex justify-center gap-4 pb-10">
          <Link
            href="/home"
            className="flex h-16 w-40 flex-col items-center justify-center rounded-lg bg-[#FFF2AD] py-4 text-center transition-all hover:bg-[#FFEC82] active:scale-95"
          >
            <p className="text-[14px] font-bold leading-tight text-gray-700">
              先輩に聞く
            </p>
            <p className="mt-0.5 scale-90 text-[12px] text-gray-800">
              Slackに送る
            </p>
          </Link>
          <ActionButton
            label={`別の困りごとを\n整理する`}
            href="/home"
            className="h-16 w-40  bg-gray-200 py-4 text-[12px] font-bold text-gray-700 transition-all hover:bg-gray-100"
          />
          <ActionButton
            label={`ダッシュボードを\n見る`}
            href="/questions/dashboard"
            className="h-16 w-40 bg-green-200 py-4 text-[12px] font-bold text-gray-800 shadow-sm transition-all hover:bg-[#9FFFAB]"
          />
        </div>
      </div>
    </div>
  )
}
