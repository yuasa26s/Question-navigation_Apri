import Link from 'next/link'
import ActionButton from '@/features/question/components/flow/ActionButton'

export default function QuestionPage() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-50 p-6">
      {/* ヘッダー */}
      <div className="mb-6 flex w-full items-center border-b pb-2">
        <Link
          href="/home"
          className="mr-4 rounded bg-gray-200 px-3 py-1 text-base text-gray-800"
        >
          🌏HOME
        </Link>
        <p className="text-base font-bold text-gray-800">
          Step 4：質問の骨格を自動生成しました
        </p>
      </div>

      {/* 説明テキスト */}
      <div className="mb-8 text-center">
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

      <div className="w-full max-w-xl">
        {/* 関連情報まとめ */}
        <p className="mb-4 cursor-pointer text-center font-bold text-blue-800">
          関連情報まとめ
        </p>

        {/* 仮説ボックス */}
        <div className="mb-4 rounded-lg border border-gray-300 bg-white p-4">
          <p className="font-bold">【仮説】</p>
          <p className="mt-2">
            依存関係の設定が不足している可能性があります。この問題を解決するためには設定ファイルを確認することが重要です。まずは基本的な設定から見直してみましょう。
          </p>
          <p className="mt-2 text-sm text-gray-500">
            （参考：類似ケースでは X の設定不足が原因となることが多いようです）
          </p>
        </div>

        {/* ボタン2つ */}
        <div className="mb-6 flex justify-end gap-4">
          <ActionButton
            label="入力内容を見直し再検索する"
            href="/questions/input"
            className="w-45 flex items-center justify-center bg-gray-200 px-4 py-3 text-sm"
          />
          <ActionButton
            label="解決した！"
            href="/dashboard"
            className="w-45 flex items-center justify-center bg-green-300 px-8 py-6 text-sm"
          />
        </div>

        {/* 質問文エリア */}
        <div className="mb-4 rounded-lg border border-gray-300 bg-white p-4">
          <textarea
            className="h-70 w-full resize-none text-sm outline-none"
            defaultValue={`環境構築のステップ3でエラーが発生し、原因がわからず先に進めません。\n\n【状況】\nステップ3の依存関係インストール時にエラーが出ています。\n\n【困っている点】\nマニュアルを確認しましたが、該当箇所が見つからず、原因が特定できません。\n\n【試したこと】\n・マニュアルの再確認\n・再インストール\n・関連する設定ファイルの確認\n\n【仮説】\n依存関係の設定が不足している可能性があります。`}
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
