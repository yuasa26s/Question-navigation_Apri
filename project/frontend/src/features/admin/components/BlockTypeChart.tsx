'use client'

type Props = {
  distribution: { key: string; label: string; count: number; trend: string }[]
  actionStats: { key: string; label: string; percent: number }[]
}

export const BlockTypeChart = ({
  distribution = [],
  actionStats = [],
}: Props) => {
  const actionColors: Record<string, string> = {
    manual: '#eab308',
    search: '#86efac',
    colleague: '#3b82f6',
    trial: '#a855f7',
    none: '#f97316',
  }

  const getGradient = () => {
    // 1. 強制的に数値化し、0より大きいものだけ抽出
    const validStats = actionStats
      .map((s) => ({ ...s, numPercent: Number(s.percent) || 0 }))
      .filter((s) => s.numPercent > 0)

    if (validStats.length === 0) return null

    // 2. 合計値を算出し、比率を再調整（合計が100%にならないリスクを回避）
    const total = validStats.reduce((sum, s) => sum + s.numPercent, 0)

    let currentPercent = 0
    const parts = validStats.map((s) => {
      const start = currentPercent
      // 実際の合計値に基づいて比率を計算し直す
      const p = (s.numPercent / total) * 100
      currentPercent += p
      const end = Math.min(currentPercent, 100)
      return `${actionColors[s.key] || '#ccc'} ${start.toFixed(1)}% ${end.toFixed(1)}%`
    })

    return parts.join(', ')
  }

  const gradient = getGradient()

  return (
    <div className="space-y-6">
      {/* 1. 詰まりタイプの割合テーブル*/}
      {/* 一時的に非表示
      <div>
        <h3 className="mb-3 text-[13px] font-bold text-gray-800">詰まりタイプの割合</h3>
        <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-[10px] font-bold uppercase text-gray-400">
              <tr>
                <th className="px-4 py-2">カテゴリー</th>
                <th className="px-4 py-2 text-right">件数</th>
                <th className="px-4 py-2 text-right">傾向</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {distribution.length > 0 ? (
                distribution.map((item) => (
                  <tr key={item.key} className={item.count >= 10 ? 'bg-blue-50/30' : ''}>
                    <td className="px-4 py-2.5 text-gray-700">
                      {item.label}
                      {item.count >= 10 && (
                        <span className="ml-2 inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600">重要</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-gray-900">{item.count}</td>
                    <td className="px-4 py-2.5 text-right text-xs text-gray-400">{item.trend}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={3} className="py-8 text-center text-xs text-gray-400">データ収集中...</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      */}

      {/* 2. 試した行動の統計（円グラフ） */}
      <div>
        <h3 className="mb-3 text-[13px] font-bold text-gray-800">
          試した行動の統計
        </h3>
        <div className="flex items-center gap-6 rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
          <div
            className="shrink-0"
            style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: gradient ? `conic-gradient(${gradient})` : '#f3f4f6',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)',
            }}
          />
          <div className="grid flex-1 grid-cols-1 gap-y-1.5">
            {actionStats.map((stat) => (
              <div
                key={stat.key}
                className="flex items-center gap-2 text-[11px]"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: actionColors[stat.key] || '#ccc' }}
                />
                <span className="truncate text-gray-500">{stat.label}</span>
                <span className="ml-auto font-bold text-gray-700">
                  {stat.percent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
