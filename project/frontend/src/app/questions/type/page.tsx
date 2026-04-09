'use client'

import { useRouter } from 'next/navigation'

export default function QuestionType() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <p className="mt-25 text-center text-2xl font-bold">
        あなたの状況に最も近いものを選んでください。
      </p>
      <p className="text-center text-2xl font-bold">
        迷った場合は「分類できない（自動判定）」を選べます。
      </p>
      <div className="gap-15 mx-auto mt-8 grid max-w-3xl grid-cols-3">
        <div
          className="w-55 flex h-32 items-center justify-center rounded-lg border bg-white p-6 text-xl font-bold"
          onClick={() => router.push('/questions/interview')}
        >
          用語
        </div>
        <div
          className="w-55 flex h-32 items-center justify-center rounded-lg border bg-white p-6 text-xl font-bold"
          onClick={() => router.push('/questions/interview')}
        >
          手順
        </div>
        <div
          className="w-55 flex h-32 items-center justify-center rounded-lg border bg-white p-6 text-xl font-bold"
          onClick={() => router.push('/questions/interview')}
        >
          エラー
        </div>
        <div
          className="w-55 flex h-32 items-center justify-center rounded-lg border bg-white p-6 text-xl font-bold"
          onClick={() => router.push('/questions/interview')}
        >
          前提知識
        </div>
        <div
          className="w-55 flex h-32 items-center justify-center rounded-lg border bg-white p-6 text-xl font-bold"
          onClick={() => router.push('/questions/interview')}
        >
          状況理解不足
        </div>
        <div
          className="w-55 flex h-32 items-center justify-center rounded-lg border bg-gray-200 p-6 text-xl font-bold"
          onClick={() => router.push('/questions/interview')}
        >
          分類できない
          <br />
          （自動判定）
        </div>
      </div>
    </div>
  )
}
