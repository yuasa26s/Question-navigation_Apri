import { DashboardQuestion } from '@/features/question/useDashboard'
import {
  LuSearch,
  LuFilter,
  LuLayoutGrid,
  LuCalendarDays,
} from 'react-icons/lu'

interface Props {
  questions: DashboardQuestion[]
}

export default function RecentQuestionsTable({ questions }: Props) {
  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-bold">最近の質問生成</h2>

      {/* 検索・フィルターエリア */}
      <div className="mb-3 flex items-center gap-2">
        <div className="relative flex-1">
          <LuSearch
            className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400"
            size={14}
          />
          <input
            type="text"
            placeholder="質問を検索..."
            className="w-full rounded border border-gray-200 py-1 pl-8 pr-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-1">
          {[
            {
              key: 'filter',
              icon: <LuFilter size={14} />,
              label: 'フィルター',
            },
            { key: 'grid', icon: <LuLayoutGrid size={14} /> },
            { key: 'calendar', icon: <LuCalendarDays size={14} /> },
          ].map((item) => (
            <button
              key={item.key}
              className="flex cursor-pointer items-center gap-1 rounded border border-gray-200 px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-50 active:bg-gray-100"
            >
              {item.icon}
              {item.label && <span>{item.label}</span>}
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
