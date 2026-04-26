'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/features/question/components/flow/Header'
import { useQuestionStore } from '@/features/question/store/useQuestionStore'
import { LuMessageSquareDashed } from 'react-icons/lu'

export default function InterviewPage() {
  const router = useRouter()
  const { setTried } = useQuestionStore()

  // 1. 各回答を管理するステート（初期値は空）
  const [q1, setQ1] = useState('')
  const [q2, setQ2] = useState('')
  const [q3, setQ3] = useState<string[]>([])

  // チェックボックス用のハンドラー
  const handleCheckbox = (val: string) => {
    setQ3((prev) =>
      prev.includes(val) ? prev.filter((i) => i !== val) : [...prev, val],
    )
  }

  // 2. 「次へ進む」時の保存ロジック
  const handleNext = () => {
    const actionMap: Record<string, string> = {
      マニュアルを読んだ: 'manual',
      検索した: 'search',
      同僚に聞いた: 'colleague',
      自分で試行した: 'trial',
      何も試していない: 'none',
    }

    // 選ばれたものすべてを @@key@@ 形式の文字列にする
    const actionTags = q3.map((val) => `@@${actionMap[val]}@@`).join(' ')

    const summary = [
      q1 ? `理解度:${q1}` : '',
      q2 ? `停止場所:${q2}` : '',
      q3.length > 0 ? `試行:${q3.join(',')}` : '',
      actionTags, // 例: "@@manual@@ @@search@@" が入る
    ]
      .filter(Boolean)
      .join(' / ')

    setTried(summary) // Zustandに保存
    router.push('/questions/input') // 自由入力ページ（Step 3）へ
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto w-full max-w-[1000px]">
        <Header
          title={
            <div className="flex items-center gap-2">
              <span>Step 2：</span>
              <LuMessageSquareDashed className="text-[#004BB1]" size={24} />
              <span>状況を少しだけ教えてください</span>
            </div>
          }
        />
        <div className="flex flex-col items-center">
          {/* 説明テキスト */}
          <div className="mb-8 mt-10 text-center">
            <p className="text-lg font-bold">あなたのペースで大丈夫です。</p>
            <p className="text-lg font-bold">
              いくつかの質問に答えるだけで、詰まりを整理できます。
            </p>
            <p className="mt-6 text-lg font-bold">
              スキップしたい場合は、回答せずに【次へ進む】を押してください。
            </p>
          </div>

          {/* 質問1 */}
          <div className="mb-4 w-full max-w-xl rounded-lg bg-white p-6">
            <p className="mb-3 font-bold">今どこまで理解できていますか？</p>
            <div className="flex flex-col gap-2">
              {[
                '全体の流れは理解している',
                '一部だけ理解している',
                'ほとんど理解できていない',
                'よくわからない',
              ].map((text) => (
                <label
                  key={text}
                  className="cursor-pointer hover:text-blue-600"
                >
                  <input
                    type="radio"
                    name="q1"
                    className="mr-2"
                    onChange={() => setQ1(text)}
                  />
                  {text}
                </label>
              ))}
            </div>
          </div>

          {/* 質問2 */}
          <div className="mb-4 w-full max-w-xl rounded-lg bg-white p-6">
            <p className="mb-3 font-bold">どこで止まりましたか？</p>
            <div className="flex flex-col gap-2">
              {[
                'ステップ1',
                'ステップ2',
                'ステップ3',
                'どこが問題かわからない',
              ].map((text) => (
                <label
                  key={text}
                  className="cursor-pointer hover:text-blue-600"
                >
                  <input
                    type="radio"
                    name="q2"
                    className="mr-2"
                    onChange={() => setQ2(text)}
                  />
                  {text}
                </label>
              ))}
            </div>
          </div>

          {/* 質問3 */}
          <div className="mb-4 w-full max-w-xl rounded-lg bg-white p-6">
            <p className="mb-3 font-bold">これまでに何を試しましたか？</p>
            <div className="flex flex-col gap-2">
              {[
                'マニュアルを読んだ',
                '検索した',
                '同僚に聞いた',
                '自分で試行した',
                '何も試していない',
              ].map((text) => (
                <label
                  key={text}
                  className="cursor-pointer hover:text-blue-600"
                >
                  <input
                    type="checkbox"
                    className="mr-2"
                    onChange={() => handleCheckbox(text)}
                  />
                  {text}
                </label>
              ))}
            </div>
          </div>

          {/* 次へ進むボタン */}
          <div className="mt-6 flex w-full max-w-xl justify-end">
            <button
              onClick={handleNext}
              className="
                cursor-pointer rounded-md bg-yellow-200 px-10 py-3 font-bold
                text-gray-900 transition-all
                hover:bg-yellow-300 hover:shadow-md
                active:scale-95 active:bg-yellow-400
              "
            >
              次へ進む
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
