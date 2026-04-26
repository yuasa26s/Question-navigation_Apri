'use client'

type Props = {
  actionStats: { key: string; label: string; percent: number }[]
}

export const BlockTypeChart = ({ actionStats = [] }: Props) => {
  const actionColors: Record<string, string> = {
    manual: '#FFD43D',
    search: '#ADE830',
    colleague: '#97D3FF',
    trial: '#CDA6FF',
    none: '#FF9696',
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
      {/* 試した行動の統計（円グラフ） */}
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
