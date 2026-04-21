'use client'

import { useState, useEffect } from 'react'
import DashboardBarChart from '@/features/admin/components/DashboardBarChart'
import {
  summaryCards as mockSummary,
  stuckTypeRows as mockStuck,
  barChartData as mockBar,
} from '@/features/admin/mockDashboardData'
import { apiClient } from '@/lib/utils/apiClient'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { AdminHeader } from '@/features/admin/components/AdminHeader'
import { BlockTypeChart } from '@/features/admin/components/BlockTypeChart'
import { UserInsightList } from '@/features/admin/components/UserInsightList'

const DashboardLineChart = dynamic(
  () => import('@/features/admin/components/DashboardLineChart'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[300px] items-center justify-center rounded-lg bg-gray-50">
        グラフを読み込み中...
      </div>
    ),
  },
)

interface AdminDashboardResponse {
  summary_cards: { title: string; value: string; sub: string }[]
  stuck_type_rows: { label: string; count: number; change: string }[]
  chart_data: { monthly_labels: string[]; monthly_counts: number[] }
  block_analysis: {
    step_block_counts: { name: string; value: number }[]
    distribution: {
      key: string
      label: string
      count: number
      percent: number
      trend: string
    }[]
    action_stats: { key: string; label: string; percent: number }[]
  }
  user_insights: {
    name: string
    team: string
    tenure: string
    main_block_type: string
  }[]
  trends: {
    question_creation_history: { name: string; value: number }[]
  }
  manual_proposals: string[]
}

type SummaryCardData = {
  title: string
  value: string
  sub: string
}

type StuckTypeRow = {
  label: string
  count: number
  change: string
}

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

export default function DashboardPage() {
  const [data, setData] = useState<AdminDashboardResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        const { data: resData } = await apiClient('/api/dashboard/admin/')
        setData(resData)
        console.log('Raw Data from API:', resData)
      } catch (err) {
        console.error('Fetch error:', err)
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [])

  if (isLoading || !data) {
    return (
      <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <AdminHeader />
          <div className="mt-2 flex h-[600px] flex-col items-center justify-center rounded-2xl bg-white shadow-sm border border-gray-100">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#e9d66f] border-t-transparent"></div>
            <p className="mt-6 text-lg font-bold text-gray-700">全ログデータの分析中...</p>
            <p className="mt-2 text-sm text-gray-400">これには数秒かかる場合があります。しばらくお待ちください。</p>
          </div>
        </div>
      </main>
    )
  }

  const barChartData = data?.block_analysis?.step_block_counts ?? mockBar

  const lineChartData = data?.chart_data?.monthly_labels?.map((label, index) => ({
    name: label,
    value: data.chart_data.monthly_counts[index] || 0,
  })) ?? []

  const displaySummary: SummaryCardData[] = data?.summary_cards ?? mockSummary
  const displayStuckRows: StuckTypeRow[] = data?.stuck_type_rows ?? mockStuck

  return (
      <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
        <div className="mx-auto max-w-7xl">
          {/* ヘッダーはグレーの上に直接置く */}
          <AdminHeader />

          {/* ここから白背景の大きな箱 */}
          <div className="mt-2 bg-white px-10 py-10 rounded-2xl shadow-sm border border-gray-100">
            
            {/* 1. 上部ボタン・検索 */}
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <button
                onClick={() => router.push('/payments')}
                className="cursor-pointer w-full rounded-xl bg-[#FFE380] px-6 py-5 text-lg font-bold text-gray-900 shadow-sm transition hover:opacity-90 lg:w-[240px]"
              >
                プラン・利用人数を
                <br />
                確認する
              </button>
              <div className="flex flex-1 flex-col gap-4 lg:flex-row lg:items-center lg:justify-end">
                <input
                  type="text"
                  placeholder="検索..."
                  className="h-11 w-full rounded-lg border border-gray-200 px-4 text-sm outline-none lg:max-w-xs"
                />
              </div>
            </div>

            {/* 2. サマリーカード (白背景の上にさらにカードを載せる) */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {displaySummary.map((card) => (
                <SummaryCard key={card.title} {...card} />
              ))}
            </div>

            {/* 3. マニュアル改訂提案 */}
            <section className="mt-8 rounded-xl border border-blue-100 bg-blue-50/30 p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-5 w-1.5 bg-[#97D3FF] rounded-full"></div>
                <h2 className="text-base font-bold text-gray-800">マニュアル改訂の提案</h2>
              </div>

              {/* 条件分岐 */}
              {(data?.manual_proposals ?? []).length > 0 ? (
                <div className="grid gap-4 md:grid-cols-3">
                  {(data?.manual_proposals ?? []).map((proposal, i) => (
                    <div key={i} className="rounded-lg bg-white p-4 border border-blue-100 shadow-sm">
                      <p className="text-sm leading-relaxed text-gray-700">・{proposal}</p>
                    </div>
                  ))}
                </div>
              ) : (
                /* データがない場合は一文だけ表示 */
                <p className="text-sm text-gray-500 italic">現在、分析中のため、新しい改善提案はありません。</p>
              )}
            </section>

            {/* 4. 中段：詰まりタイプ(左) + 推移(右) */}
            <div className="mt-8 grid gap-6 xl:grid-cols-12 items-stretch">
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-5 flex flex-col">
                <h2 className="text-sm font-bold text-gray-800 mb-4">詰まりタイプの割合</h2>
                <div className="overflow-hidden rounded-lg border border-gray-100">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        <th className="px-4 py-3">上位</th>
                        <th className="px-4 py-3">生成数</th>
                        <th className="px-4 py-3">変動</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(displayStuckRows || []).slice(0, 3).map((row) => (
                        <tr key={row.label} className="border-t border-gray-100">
                          <td className="px-4 py-3 text-gray-700">{row.label}</td>
                          <td className="px-4 py-3 font-medium text-gray-900">{row.count}</td>
                          <td className="px-4 py-3 text-gray-600 text-xs">{row.change}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-6 flex-grow">
                  <BlockTypeChart
                    distribution={data?.block_analysis?.distribution ?? []}
                    actionStats={data?.block_analysis?.action_stats ?? []}
                  />
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-7 flex flex-col">
                <h2 className="text-sm font-bold text-gray-800 mb-4">質問生成数の推移</h2>
                <div className="flex-grow min-h-[350px]">
                  <DashboardLineChart data={lineChartData} />
                </div>
              </section>
            </div>

            {/* 5. 下段：ユーザーリスト(左) + ステップ別(右) */}
            <div className="mt-8 grid gap-6 xl:grid-cols-12 items-start">
              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-5">
                <h2 className="text-sm font-bold text-gray-800 mb-4">社員別詰まりの傾向</h2>
                <div className="h-[400px] overflow-y-auto">
                  <UserInsightList users={data?.user_insights ?? []} />
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-7">
                <h2 className="text-sm font-bold text-gray-800 mb-2">ステップ別の詰まり数</h2>
                <p className="text-xs text-gray-400 mb-4">※ 当月分の分析</p>
                <DashboardBarChart data={barChartData} />
              </section>
            </div>
            
          </div> {/* 白背景の閉じタグ */}
        </div> {/* max-w-7xlの閉じタグ */}
      </main>
    )
  }
