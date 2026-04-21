'use client'

import Header from '@/features/question/components/flow/Header'
import { useQuestionStore } from '@/features/question/store/useQuestionStore'
import { useQuestionActions } from '@/features/question/useQuestionActions'
import { LuPencilLine } from 'react-icons/lu'

export default function InputPage() {
  const { context, setContext } = useQuestionStore()
  const { saveAndGenerate, isSubmitting } = useQuestionActions()

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto w-full max-w-[1000px]">
        <Header
          title={
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Step 3：</span>
              <LuPencilLine
                className="shrink-0 text-[#004BB1]"
                size={24}
                strokeWidth={2}
              />
              <span className="font-bold">状況を自由に書いてください</span>
            </div>
          }
        />
        <div className="flex flex-col items-center">
          {/* 説明テキスト */}
          <div className="mb-8 mt-10 text-center">
            <p className="text-lg font-bold">
              ここまでの整理をもとに、あなたの言葉で書ける範囲で大丈夫です。
            </p>
            <p className="text-lg font-bold">
              うまく書けなくても問題ありません。
            </p>
            <p className="text-lg font-bold">
              &quot;わからない&quot;をそのまま書くことが、質問づくりの第一歩です。
            </p>
          </div>

          {/* メインエリア */}
          <div className="w-full max-w-xl">
            {/* ヒント */}
            <div className="mb-2 flex flex-col items-center">
              <p className="mb-2 text-sm font-bold">回答記入のヒント</p>
              <div className="text-left">
                <p className="text-sm">・今どんな状況ですか</p>
                <p className="text-sm">・どこで止まりましたか</p>
                <p className="text-sm">・どこまで理解できていますか</p>
                <p className="text-sm">・何を試しましたか</p>
                <p className="text-sm">・不安に感じていることはありますか</p>
              </div>
            </div>

            {/* テキストエリア */}
            <div className="rounded-lg border border-gray-300 bg-white p-4">
              <p className="mb-2 text-center text-sm text-gray-400">回答記入</p>
              <textarea
                className="h-48 w-full p-4 text-sm"
                placeholder="例）ステップ3でエラーが出てしまった。マニュアルを読んだが原因がわからない。"
                value={context}
                onChange={(e) => setContext(e.target.value)}
              />
            </div>

            {/* 次へ進むボタン */}
            <div className="mt-4 flex justify-end">
              <button
                onClick={saveAndGenerate}
                type="button"
                disabled={context.length === 0 || isSubmitting}
                className={`rounded-md px-10 py-3 font-bold transition-all ${
                  context.length === 0 || isSubmitting
                    ? 'cursor-not-allowed bg-gray-300 opacity-50'
                    : 'cursor-pointer bg-yellow-200 hover:bg-yellow-300 hover:shadow-md active:scale-95'
                }`}
              >
                {isSubmitting ? '生成を開始しています...' : '次へ進む'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
