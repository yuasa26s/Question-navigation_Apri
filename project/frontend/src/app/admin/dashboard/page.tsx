import DashboardBarChart from '@/features/admin/components/DashboardBarChart'
import DashboardLineChart from '@/features/admin/components/DashboardLineChart'
import {
  summaryCards,
  stuckTypeRows,
  userRows,
  barChartData,
  lineChartData,
} from '@/features/admin/mockDashboardData'

type SummaryCardProps = {
  title: string
  value: string
  sub: string
}

function SummaryCard({ title, value, sub }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-4 text-4xl font-bold tracking-tight text-gray-900">
        {value}
      </p>
      <p className="mt-3 text-sm text-gray-400">{sub}</p>
    </div>
  )
}

function SimplePieChart() {
  return (
    <div className="flex items-center gap-6">
      <div className="relative h-40 w-40 rounded-full bg-[conic-gradient(#f97316_0deg_108deg,#facc15_108deg_198deg,#22c55e_198deg_252deg,#ef4444_252deg_360deg)]" />
      <div className="space-y-2 text-sm text-gray-700">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-orange-500" />
          試したことなし 30%
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-yellow-400" />
          マニュアル確認のみ 25%
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-green-500" />
          検索・自己調査 20%
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500" />
          複数回試行 25%
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
      <div className="mx-auto max-w-7xl">
        <section className="border-2 border-blue-500 bg-white">
          <div className="flex items-center justify-between px-6 py-3">
            <h1 className="text-lg font-bold text-gray-900">
              全体ダッシュボード（管理者）
            </h1>

            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span>ログイン</span>
              <span className="font-medium">鈴木ゆり</span>
            </div>
          </div>
        </section>

        <section className="bg-white px-10 py-8">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <button className="w-full rounded-xl bg-[#e9d66f] px-6 py-5 text-lg font-bold text-gray-900 shadow-sm transition hover:opacity-90 lg:w-[240px]">
              プラン・利用人数を
              <br />
              確認する
            </button>

            <div className="flex flex-1 flex-col gap-4 lg:flex-row lg:items-center lg:justify-end">
              <input
                type="text"
                placeholder="検索..."
                className="h-11 w-full rounded-lg border border-gray-200 px-4 text-sm outline-none placeholder:text-gray-400 focus:border-gray-400 lg:max-w-xs"
              />

              <button className="h-11 rounded-lg bg-gray-200 px-8 text-sm font-medium text-gray-700 transition hover:bg-gray-300">
                ログアウト
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <SummaryCard
                key={card.title}
                title={card.title}
                value={card.value}
                sub={card.sub}
              />
            ))}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-5">
              <h2 className="text-sm font-bold text-gray-800">
                詰まりタイプの割合（組織全体）
              </h2>

              <div className="mt-4 overflow-hidden rounded-lg border border-gray-100">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="px-4 py-3">上位</th>
                      <th className="px-4 py-3">質問生成数</th>
                      <th className="px-4 py-3">変動</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stuckTypeRows.map((row) => (
                      <tr key={row.label} className="border-t border-gray-100">
                        <td className="px-4 py-3 text-gray-700">{row.label}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">
                          {row.count}
                        </td>
                        <td className="px-4 py-3 text-gray-600">
                          {row.change}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6">
                <h3 className="mb-4 text-sm font-bold text-gray-800">
                  試した行動（質問前の行動）（UIのみ）
                </h3>
                <SimplePieChart />
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-7">
              <div>
                <h2 className="text-sm font-bold text-gray-800">
                  ステップ別の詰まり数（組織全体）
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  このグラフは、当月質問生成フローの各ステップで発生した詰まりの数を示します。
                </p>
              </div>

              <DashboardBarChart data={barChartData} />
            </section>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-gray-800">
                  ユーザー別の詰まり傾向（UIのみ）
                </h2>
                <input
                  type="text"
                  placeholder="検索..."
                  className="h-10 w-40 rounded-lg border border-gray-200 px-3 text-sm outline-none placeholder:text-gray-400 focus:border-gray-400"
                />
              </div>

              <div className="space-y-4">
                {userRows.map((user) => (
                  <div
                    key={user.name}
                    className="border-b border-gray-100 pb-4 last:border-b-0"
                  >
                    <p className="font-semibold text-gray-900">{user.name}</p>
                    <p className="mt-1 text-sm text-gray-500">{user.role}</p>
                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {user.status}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex flex-col gap-6 xl:col-span-7">
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-gray-800">
                  質問生成数の推移
                </h2>
                <DashboardLineChart data={lineChartData} />
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-gray-800">
                  マニュアル改訂提案（UIのみ）
                </h2>
                <div className="mt-4 space-y-2 text-sm text-gray-700">
                  <p>・Git運用の手順が分かりづらい箇所があります</p>
                  <p>・環境構築のステップ3〜4で詰まりが多発しています</p>
                  <p>・用語説明の不足が見られます</p>
                  <p>・今後のアップデートで詳細が表示されます</p>
                </div>
              </section>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
