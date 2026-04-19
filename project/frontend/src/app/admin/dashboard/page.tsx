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

  if (isLoading)
    return <div className="p-10 text-center">データを読み込み中...</div>

  const barChartData = data?.block_analysis?.step_block_counts ?? mockBar

  const lineChartData =
    data?.chart_data?.monthly_labels?.map((label, index) => ({
      name: label,
      value: data.chart_data.monthly_counts[index],
    })) ?? []

  const displaySummary: SummaryCardData[] = data?.summary_cards ?? mockSummary
  const displayStuckRows: StuckTypeRow[] = data?.stuck_type_rows ?? mockStuck

  return (
    <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
      <div className="mx-auto max-w-7xl">
        {/* ヘッダー */}
        <AdminHeader title="全体ダッシュボード（管理者）" />

        <section className="bg-white px-10 py-8">
          {/* 上部ボタン・検索 */}
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <button
              onClick={() => router.push('/payments')}
              className="w-full rounded-xl bg-[#e9d66f] px-6 py-5 text-lg font-bold text-gray-900 shadow-sm transition hover:opacity-90 lg:w-[240px]"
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

          {/* サマリーカード */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {displaySummary.map((card) => (
              <SummaryCard
                key={card.title}
                title={card.title}
                value={card.value}
                sub={card.sub}
              />
            ))}
          </div>

          {/* 中段：詰まりタイプ表 + 棒グラフ */}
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
                    {(displayStuckRows || []).slice(0, 3).map((row) => (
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
                <BlockTypeChart
                  distribution={data?.block_analysis?.distribution ?? []}
                  actionStats={data?.block_analysis?.action_stats ?? []}
                />
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-7">
              <h2 className="text-sm font-bold text-gray-800">
                ステップ別の詰まり数（組織全体）
              </h2>
              <DashboardBarChart data={barChartData} />
            </section>
          </div>

          {/* 下段：ユーザーリスト + 折れ線グラフ + マニュアル提案 */}
          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-5">
              <div style={{ height: '400px', overflowY: 'auto' }}>
                <UserInsightList users={data?.user_insights ?? []} />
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
                  マニュアル改訂提案
                </h2>
                <div className="mt-4 space-y-2 text-sm text-gray-700">
                  {(data?.manual_proposals ?? []).map(
                    (proposal: string, i: number) => (
                      <p key={i}>・{proposal}</p>
                    ),
                  )}
                </div>
              </section>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
