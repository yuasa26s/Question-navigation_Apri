import { DashboardQuestion } from '@/features/question/useDashboard'

interface Props {
  questions: DashboardQuestion[]
}

export default function RecentQuestionsTable({ questions }: Props) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-bold">最近の質問生成</h2>

      {/* 検索・フィルターエリア（現状は見た目のみ） */}
      <div className="mb-3 flex items-center gap-2">
        <input
          type="text"
          placeholder="質問を検索..."
          className="flex-1 rounded border border-gray-200 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <div className="flex gap-1">
          {['フィルター', '⊞', '📅'].map((icon) => (
            <button
              key={icon}
              className="cursor-pointer rounded border border-gray-200 px-2 py-1 text-xs text-gray-500 hover:bg-gray-50"
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* テーブルエリア */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-2 text-left font-medium">質問ID</th>
              <th className="py-2 text-left font-medium">相談内容の抜粋</th>
              <th className="py-2 text-right font-medium">日付</th>
              <th className="py-2 text-right font-medium">解決</th>
            </tr>
          </thead>
          <tbody>
            {questions.length > 0 ? (
              questions.map((q) => (
                <tr
                  key={q.id}
                  className="border-b border-gray-50 transition-colors hover:bg-gray-50"
                >
                  <td className="py-3 font-mono text-xs text-gray-400">
                    {q.id?.split('-')[0] || q.id?.slice(0, 8)}
                  </td>
                  <td className="py-3 text-gray-700">{q.title}</td>
                  <td className="py-3 text-right text-gray-400">{q.date}</td>
                  <td className="py-3 text-right font-bold text-green-500">
                    {q.is_resolved ? '✓' : ''}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-10 text-center text-gray-400">
                  質問データがありません
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
