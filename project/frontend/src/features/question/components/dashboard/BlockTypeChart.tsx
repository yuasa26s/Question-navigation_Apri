type Props = {
  distribution: { key: string; label: string; count: number; trend: string }[];
  actionStats: { key: string; label: string; percent: number }[];
};

export const BlockTypeChart = ({ distribution, actionStats }: Props) => {
  const actionColors: Record<string, string> = {
    manual: '#eab308', search: '#86efac', colleague: '#3b82f6', trial: '#a855f7', none: '#f97316',
  };

  // 累積計算を副作用なしで実行 (reduceを使用)
  const gradient = actionStats.reduce((acc, s, index) => {
    // これまでの合計値を計算
    const start = actionStats.slice(0, index).reduce((sum, item) => sum + item.percent, 0);
    const end = start + s.percent;
    const part = `${actionColors[s.key] || '#ccc'} ${start}% ${end}%`;
    return acc ? `${acc}, ${part}` : part;
  }, "");

  return (
    <div className="space-y-4">
      {/* 詰まりタイプの割合テーブル */}
      <div className="rounded-lg bg-white p-4 shadow-sm border border-gray-100">
        <h2 className="mb-3 text-sm font-bold text-gray-800">詰まりタイプの割合</h2>
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b text-gray-400 text-[11px]">
              <th className="py-1">カテゴリー</th>
              <th className="py-1 text-right">件数</th>
              <th className="py-1 text-right">変動</th>
            </tr>
          </thead>
          <tbody>
            {distribution.map((item) => (
              <tr 
                key={item.key} 
                className={`border-b last:border-0 ${item.count >= 5 ? 'bg-orange-50/40' : 'hover:bg-gray-50/50'}`}
              >
                <td className="py-2 text-gray-700">
                  {item.label}
                  {item.count >= 5 && (
                    <span className="ml-2 text-[10px] text-orange-500 font-bold bg-orange-100 px-1 rounded">Check</span>
                  )}
                </td>
                <td className={`py-2 text-right font-semibold ${item.count >= 5 ? 'text-orange-600' : ''}`}>
                  {item.count}
                </td>
                <td className="py-2 text-right text-green-600 text-[10px]">{item.trend}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 試した行動の統計（円グラフ） */}
      <div className="rounded-lg bg-white p-4 shadow-sm border border-gray-100">
        <h2 className="mb-3 text-sm font-bold text-gray-800">試した行動の統計</h2>
        <div className="flex items-center gap-6">
          <div 
            style={{ 
              width: '100px', 
              height: '100px', 
              borderRadius: '50%', 
              background: `conic-gradient(${gradient || '#f3f4f6 0% 100%'})` 
            }} 
          />
          <div className="space-y-1 text-[11px] text-gray-500">
            {actionStats.map(stat => (
              <div key={stat.key} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: actionColors[stat.key] }} />
                <span className="w-24 leading-none">{stat.label}</span>
                <span className="font-bold text-gray-700">{stat.percent}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
