import ActionButton from '@/features/question/components/flow/ActionButton'
import Link from 'next/link'

export default function InputPage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 p-6">
      {/*ヘッダー*/}
      <div className="mb-6 flex w-full items-center border-b pb-2">
        <Link
          href="/home"
          className="mr-4 rounded bg-gray-300 px-3 py-1 text-base"
        >
          🌏HOME
        </Link>
        <p className="text-base font-bold">
          Step 3：✍️ 状況を自由に書いてください
        </p>
      </div>

      {/* 説明テキスト */}
      <div className="mb-8 mt-8 text-center">
        <p className="text-lg font-bold">
          ここまでの整理をもとに、あなたの言葉で書ける範囲で大丈夫です。
        </p>
        <p className="text-lg font-bold">うまく書けなくても問題ありません。</p>
        <p className="text-lg font-bold">
          &ldquo;わからない&rdquo;をそのまま書くことが、質問づくりの第一歩です。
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
          />
        </div>

        {/* 次へ進むボタン */}
        <div className="mt-4 flex justify-end">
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
