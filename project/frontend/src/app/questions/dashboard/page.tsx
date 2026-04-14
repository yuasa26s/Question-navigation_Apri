import MenuCard from '@/features/question/components/flow/MenuCard'
import SearchPanel from '@/features/question/components/flow/SearchPanel'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* ヘッダー */}
      <div className="mb-6 border-b">
        <h1 className="text-xl font-bold">個人ダッシュボード</h1>
      </div>

      {/* 上部アクションエリア */}
      <div className="flex items-start gap-4">
        <div className="-mr-12 origin-top-left scale-75">
          <MenuCard
            title="困っていることを整理する"
            description="今の状況を言語化して、質問や検索につなげます"
            href="/questions/type"
          />
        </div>
        <div className="-ml-4 origin-top-left scale-[0.70]">
          <SearchPanel />
        </div>
      </div>

      {/* 統計カード4つ */}
      <div className="-mt-8 mb-6 grid grid-cols-4 gap-4">
        <div className="space-y-2 rounded-lg bg-white p-3">
          <p className="text-sm font-bold">質問生成数</p>
          <p className="text-2xl font-bold">30</p>
          <p className="text-sm text-gray-400">前月比 データなし</p>
        </div>
        <div className="space-y-2 rounded-lg bg-white p-3">
          <p className="text-sm font-bold">詰まりタイミング</p>
          <p className="text-2xl font-bold">入社2週目 40%</p>
          <p className="text-sm text-gray-400">データなし</p>
        </div>
        <div className="space-y-2 rounded-lg bg-white p-3">
          <p className="text-sm font-bold">詰まりポイント</p>
          <p className="text-2xl font-bold">Git運用</p>
          <p className="text-sm text-gray-400">関連質問生成数 +20%</p>
        </div>
        <div className="space-y-2 rounded-lg bg-white p-3">
          <p className="text-sm font-bold">次におすすめの行動</p>
          <p className="text-2xl font-bold">用語の基礎を確認する</p>
          <p className="text-sm text-gray-400">用語理解不足 +20%</p>
        </div>
      </div>

      {/* 下部2カラムレイアウト */}
      <div className="grid grid-cols-2 gap-4">
        {/* 左カラム */}
        <div>
          {/* 詰まりタイプの割合テーブル */}
          <div className="mb-4 rounded-lg bg-white p-4">
            <h2 className="mb-3 text-sm font-bold">詰まりタイプの割合</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="py-1 text-left">上位</th>
                  <th className="py-1 text-right">質問生成数</th>
                  <th className="py-1 text-right">変動</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="py-1">用語理解不足</td>
                  <td className="py-1 text-right">20</td>
                  <td className="py-1 text-right">+24%</td>
                </tr>
                <tr className="border-b">
                  <td className="py-1">前提理解不足</td>
                  <td className="py-1 text-right">5</td>
                  <td className="py-1 text-right">+8%</td>
                </tr>
                <tr>
                  <td className="py-1">手順知識不足</td>
                  <td className="py-1 text-right">1</td>
                  <td className="py-1 text-right">+2%</td>
                </tr>
              </tbody>
            </table>
            {/* 試した行動（仮置き） */}
            <div className="mt-4 rounded-lg bg-white p-4">
              <h2 className="mb-3 text-sm font-bold">
                試した行動（質問前の行動）
              </h2>
              <div className="flex items-center gap-4">
                {/* 円グラフ */}
                <div
                  style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background:
                      'conic-gradient(#f97316 0% 40%, #eab308 40% 95%, #86efac 95% 100%)',
                  }}
                />
                {/* 凡例 */}
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-orange-500" />
                    試したことなし 40%
                  </p>
                  <p>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-yellow-500" />
                    マニュアル確認のみ 55%
                  </p>
                  <p>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-300" />
                    検索・自己調査 5%
                  </p>
                  <p>
                    <span className="mr-1 inline-block h-2 w-2 rounded-full bg-gray-300" />
                    複数回試行 0%
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 改善アクション履歴 */}
          <div className="mt-4 space-y-4 rounded-lg bg-white p-4">
            <h2 className="mb-3 text-sm font-bold">改善アクション履歴</h2>
            <p className="mb-2 text-xs">
              当月質問生成フローの中での回答から抽出しています。
            </p>
            <p className="py-1 text-sm">マニュアルの確認</p>
            <p className="py-1 text-sm">検索活用</p>
            <p className="py-1 text-sm">同僚相談</p>
            <p className="mt-2 text-xs">
              ※今後のアップデートで詳細が表示されます
            </p>
          </div>
        </div>

        {/* 右カラム */}
        <div>
          <div>
            {/* 最近の質問生成リスト */}
            <div className="rounded-lg bg-white p-4">
              <h2 className="mb-3 text-sm font-bold">最近の質問生成</h2>
              {/* 検索・フィルターエリア */}
              <div className="mb-3 flex items-center gap-2">
                <input
                  type="text"
                  placeholder="質問を検索..."
                  className="flex-1 rounded border border-gray-200 px-2 py-1 text-sm"
                />
                <button className="rounded border border-gray-200 px-2 py-1 text-xs text-gray-500">
                  フィルター
                </button>
                <button className="rounded border border-gray-200 px-2 py-1 text-xs text-gray-500">
                  ⊞
                </button>
                <button className="rounded border border-gray-200 px-2 py-1 text-xs text-gray-500">
                  📅
                </button>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-1 text-left">質問ID</th>
                    <th className="py-1 text-left">タイトル</th>
                    <th className="py-1 text-right">日付</th>
                    <th className="py-1 text-right">解決</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-123</td>
                    <td className="py-1">手順通りにやってもうまくいかない</td>
                    <td className="py-1 text-right text-gray-400">4月30日</td>
                    <td className="py-1 text-right"></td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-122</td>
                    <td className="py-1">タグ修正ができない</td>
                    <td className="py-1 text-right text-gray-400">4月20日</td>
                    <td className="py-1 text-right"></td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-121</td>
                    <td className="py-1">チームでのGit運用方法がわからない</td>
                    <td className="py-1 text-right text-gray-400">4月20日</td>
                    <td className="py-1 text-right"></td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-120</td>
                    <td className="py-1">
                      Git管理していたものが消えてしまった
                    </td>
                    <td className="py-1 text-right text-gray-400">4月17日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-119</td>
                    <td className="py-1">手順通りに環境構築したがエラー発生</td>
                    <td className="py-1 text-right text-gray-400">4月16日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-118</td>
                    <td className="py-1">手順がわからない</td>
                    <td className="py-1 text-right text-gray-400">4月16日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-117</td>
                    <td className="py-1">エラー発生</td>
                    <td className="py-1 text-right text-gray-400">4月15日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-116</td>
                    <td className="py-1">用語がわからない</td>
                    <td className="py-1 text-right text-gray-400">4月14日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-115</td>
                    <td className="py-1">サンプルデータで取得を試した</td>
                    <td className="py-1 text-right text-gray-400">4月14日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-114</td>
                    <td className="py-1">マニュアル5ページ目の疑問</td>
                    <td className="py-1 text-right text-gray-400">4月13日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-113</td>
                    <td className="py-1">⚫︎⚫︎がうまく進まない</td>
                    <td className="py-1 text-right text-gray-400">4月12日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-112</td>
                    <td className="py-1">エラー発生</td>
                    <td className="py-1 text-right text-gray-400">4月12日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                  <tr className="border-b border-gray-400">
                    <td className="py-2 text-gray-400">FIG-111</td>
                    <td className="py-1">ステップ2から進めない</td>
                    <td className="py-1 text-right text-gray-400">4月11日</td>
                    <td className="py-1 text-right text-gray-400">✓</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
