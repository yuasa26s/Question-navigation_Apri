import { getQuestion } from '@features/question/api'
export const revalidate = 0

export default async function Home() {
  // 固定値ではなく環境変数から読み込む
  const questionId = process.env.NEXT_PUBLIC_SAMPLE_QUESTION_ID

  // もし環境変数が設定されていなければエラーを表示するなどの処理
  if (!questionId) {
    return <div>.env に NEXT_PUBLIC_SAMPLE_QUESTION_ID を設定してください</div>
  }

  // 1. データを保持する変数を定義
  let question = null

  try {
    // 2. データ取得だけを try の中で実行
    question = await getQuestion(questionId)
  } catch {
    // 3. エラー時はここでエラー用のJSXを返す（疎通確認用のため削除）
    return (
      <div className="p-8 text-red-500">
        API接続エラー: データの取得に失敗しました。
      </div>
    )
  }

  // 4. 正常系：try/catch の外で JSX を return する
  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-4 text-2xl font-bold">RAG生成質問の確認</h1>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
        <div className="mb-4">
          <span className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            {question.problem_type}
          </span>
          <p className="mt-2 italic text-gray-600">「{question.context}」</p>
        </div>

        <div className="mb-4 rounded-md bg-blue-50 p-4">
          <p className="font-medium text-blue-900">AIが生成した質問：</p>
          <p className="text-lg font-semibold text-blue-800">
            {question.generated_question}
          </p>
        </div>

        <div className="border-t pt-4 text-sm text-gray-500">
          <p>参照資料: {question.generated_reference}</p>
          <p className="mt-2">ステータス: {question.status}</p>
        </div>
      </div>
    </div>
  )
}
