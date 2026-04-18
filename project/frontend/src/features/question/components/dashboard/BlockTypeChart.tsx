type Props = {
  distribution: { key: string; label: string; count: number; trend: string }[]
  actionStats: { key: string; label: string; percent: number }[]
}

export const BlockTypeChart = ({ distribution, actionStats }: Props) => {
  const actionColors: Record<string, string> = {
    manual: '#eab308',
    search: '#86efac',
    colleague: '#3b82f6',
    trial: '#a855f7',
    none: '#f97316',
  }

  // 円グラフのグラデーション計算
  const getGradient = () => {
    let currentPercent = 0
    const parts = actionStats.map((s) => {
      const start = currentPercent
      currentPercent += s.percent
      return `${actionColors[s.key] || '#ccc'} ${start}% ${currentPercent}%`
    })
    return parts.length > 0 ? parts.join(', ') : null
  }

  const gradient = getGradient()

  return (
    <div className="space-y-4">
      {/* 1. 詰まりタイプの割合 */}
      <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-800">
          詰まりタイプの割合
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-[11px] text-gray-400">
              <th className="py-1">カテゴリー</th>
              <th className="py-1 text-right">件数</th>
              <th className="py-1 text-right">変動</th>
            </tr>
          </thead>
          <tbody>
            {distribution.length > 0 ? (
              distribution.map((item) => (
                <tr
                  key={item.key}
                  className={`border-b last:border-0 ${item.count >= 10 ? 'bg-blue-50/40' : 'hover:bg-gray-50/50'}`}
                >
                  <td className="py-2 text-gray-600">
                    {item.label}
                    {item.count >= 10 && (
                      <span className="ml-2 rounded-full border border-blue-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-blue-500 shadow-sm">
                        Focus
                      </span>
                    )}
                  </td>
                  <td
                    className={`py-2 text-right font-semibold ${item.count >= 10 ? 'text-blue-600' : ''}`}
                  >
                    {item.count}
                  </td>
                  <td className="py-2 text-right text-[10px] text-slate-400">
                    {item.trend}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="py-8 text-center text-xs text-gray-400"
                >
                  分析データ収集中...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* 2. 試した行動の統計（円グラフ） */}
      <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-800">
          試した行動の統計
        </h2>
        <div className="flex items-center gap-6">
          <div
            style={{
              width: '100px',
              height: '100px',
              borderRadius: '50%',
              background: `conic-gradient(${gradient || '#f3f4f6 0% 100%'})`,
            }}
          />
          <div className="space-y-1 text-[11px] text-gray-500">
            {actionStats.some((s) => s.percent > 0) ? (
              actionStats.map((stat) => (
                <div key={stat.key} className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: actionColors[stat.key] }}
                  />
                  <span className="w-24 leading-none">{stat.label}</span>
                  <span className="font-bold text-gray-700">
                    {stat.percent}%
                  </span>
                </div>
              ))
            ) : (
              <p className="text-gray-400">行動データなし</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
