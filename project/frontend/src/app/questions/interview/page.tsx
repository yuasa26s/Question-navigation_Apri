'use client'

import Header from '@/features/question/components/flow/Header'
import ActionButton from '@/features/question/components/flow/ActionButton'

export default function InterviewPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <Header title="Step 2：💬  状況を少しだけ教えてください" />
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
            <label>
              <input type="radio" name="q1" className="mr-2" />
              全体の流れは理解している
            </label>
            <label>
              <input type="radio" name="q1" className="mr-2" />
              一部だけ理解している
            </label>
            <label>
              <input type="radio" name="q1" className="mr-2" />
              ほとんど理解できていない
            </label>
            <label>
              <input type="radio" name="q1" className="mr-2" />
              よくわからない
            </label>
          </div>
        </div>

        {/* 質問2 */}
        <div className="mb-4 w-full max-w-xl rounded-lg bg-white p-6">
          <p className="mb-3 font-bold">どこで止まりましたか？</p>
          <div className="flex flex-col gap-2">
            <label>
              <input type="radio" name="q2" className="mr-2" />
              ステップ1
            </label>
            <label>
              <input type="radio" name="q2" className="mr-2" />
              ステップ2
            </label>
            <label>
              <input type="radio" name="q2" className="mr-2" />
              ステップ3
            </label>
            <label>
              <input type="radio" name="q2" className="mr-2" />
              どこが問題かわからない
            </label>
          </div>
        </div>

        {/* 質問3 */}
        <div className="mb-4 w-full max-w-xl rounded-lg bg-white p-6">
          <p className="mb-3 font-bold">これまでに何を試しましたか？</p>
          <div className="flex flex-col gap-2">
            <label>
              <input type="checkbox" className="mr-2" />
              マニュアルを読んだ
            </label>
            <label>
              <input type="checkbox" className="mr-2" />
              検索した
            </label>
            <label>
              <input type="checkbox" className="mr-2" />
              同僚に聞いた
            </label>
            <label>
              <input type="checkbox" className="mr-2" />
              自分で試行した
            </label>
            <label>
              <input type="checkbox" className="mr-2" />
              何も試していない
            </label>
          </div>
        </div>

        {/* 次へ進むボタン */}
        <div className="mt-6 flex w-full max-w-xl justify-end">
          <ActionButton
            label="次へ進む"
            href="/questions/1"
            className="bg-yellow-200 px-10 py-3"
          />
        </div>
      </div>
    </div>
  )
}
