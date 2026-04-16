'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getBaseUrl } from '@/lib/utils/api'
import { Question } from '@/types/question'

export default function DebugPage() {
  const [question, setQuestion] = useState<Question | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const baseUrl = getBaseUrl()
        const res = await fetch(`${baseUrl}/api/questions/`, {
          credentials: 'include',
        })
        if (!res.ok) throw new Error(`HTTP Error: ${res.status}`)
        const data = await res.json()
        setQuestion(data.length > 0 ? data[0] : null)
      } catch (e: unknown) {
        if (e instanceof Error) {
          setError(e.message)
        } else {
          setError('予期せぬエラーが発生しました')
        }
      }
    }
    fetchLatest()
  }, [])

  if (error) return <div className="p-8 text-red-500">Error: {error}</div>
  if (!question) return <div className="p-8">読み込み中...またはデータなし</div>

  return (
    <div className="mx-auto max-w-2xl p-8">
      <div className="mb-6 flex items-center justify-between border-b pb-2">
        <h1 className="text-2xl font-bold">🛠️ Latest RAG Debug</h1>
        <span className="rounded bg-green-100 px-2 py-1 text-xs text-green-700">
          Auto-Fetch
        </span>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold uppercase text-blue-700">
            {question.problem_type}
          </span>
          <span className="font-mono text-xs text-gray-400">
            ID: {question.id}
          </span>
        </div>

        <div className="mb-6">
          <p className="mb-1 text-xs font-semibold text-gray-400">
            USER CONTEXT:
          </p>
          <div className="rounded bg-gray-50 p-3 italic leading-relaxed text-gray-700">
            「{question.context}」
          </div>
        </div>

        <div className="mb-6 rounded-lg border border-indigo-100 bg-indigo-50 p-5">
          <p className="mb-2 text-xs font-bold text-indigo-900">
            GENERATED QUESTION:
          </p>
          <p className="whitespace-pre-wrap text-lg font-bold leading-snug text-indigo-800">
            {question.generated_question}
          </p>
        </div>

        <div className="space-y-4 border-t pt-4 text-sm text-gray-500">
          <div>
            <p className="text-xs font-semibold text-gray-400">REFERENCE:</p>
            <div className="mt-1 whitespace-pre-wrap leading-relaxed">
              {question.generated_reference || 'No reference found'}
            </div>
          </div>
          <div className="flex gap-6 rounded bg-gray-50 p-2 font-mono text-xs">
            <p>STATUS: {question.status}</p>
            <p>
              CREATED: {new Date(question.created_at).toLocaleString('ja-JP')}
            </p>
          </div>
          {/* 決済デバックリンク */}
          <div className="fixed bottom-4 right-4 z-50">
            <Link
              href="/payments"
              className="rounded-full bg-red-600 px-6 py-3 font-bold text-white shadow-xl hover:bg-red-700"
            >
              🔴 デモ用：決済画面へ
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
