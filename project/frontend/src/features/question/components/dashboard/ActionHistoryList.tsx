type Props = {
  recentDoneActions: string[]
}

export const ActionHistoryList = ({ recentDoneActions }: Props) => {
  return (
    <div className="space-y-4">
      {/* 履歴リスト：バックエンドからのリアルな履歴を表示 */}
      <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-gray-800">
          改善アクション履歴
        </h2>
        <p className="mb-3 text-[10px] text-gray-400">
          当月質問生成フローから抽出しています。
        </p>
        <div className="space-y-2">
          {recentDoneActions.map((action, index) => (
            <div
              key={index}
              className="rounded border-l-2 border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700"
            >
              {action}
            </div>
          ))}
        </div>
        <p className="mt-4 text-[10px] italic text-gray-300">
          ※直近3件のアクションを表示中
        </p>
      </div>
    </div>
  )
}
