"use client";

import { useDashboard } from '../../useDashboard'
import { StatCard } from './StatCard'
import RecentQuestionsTable from './RecentQuestionsTable'
import { BlockTypeChart } from './BlockTypeChart'
import { ActionHistoryList } from './ActionHistoryList'

export default function PersonalDashboard() {
  const { data, isLoading, error } = useDashboard()

  if (isLoading) return <div className="p-6 text-gray-500">読み込み中...</div>
  if (error) return <div className="p-6 text-red-500">エラー: {error}</div>
  if (!data) return null

  const displayPointMap = {
    terminology: '用語理解',
    procedure: '手順知識',
    error: 'エラー解消',
  };

  const displayPoint = (data.stats.block_point in displayPointMap)
    ? displayPointMap[data.stats.block_point as keyof typeof displayPointMap]
    : '分析中';

  return (
    <div className="p-6 max-w-7xl mx-auto">
      
      {/* 上段：統計カードエリア */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard title="質問生成数" value={data.stats.total_questions} description="当月合計" />
        <StatCard title="詰まりタイミング" value={data.stats.block_timing} description="傾向分析" />
        <StatCard title="詰まりポイント" value={displayPoint} description="頻出カテゴリ" />
        <StatCard title="次におすすめの行動" value={data.stats.next_action} description="アドバイス" />
      </div>

    {/* 下段：2カラムレイアウト */}
    <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] gap-6">
        
        {/* 左側：分析系（グラフ・割合・履歴） */}
        <div className="space-y-4">
        <BlockTypeChart 
          distribution={data.distribution} 
          actionStats={data.action_stats} 
        />
        <ActionHistoryList 
          summary={data.stats.next_action} 
          recentDoneActions={data.recent_done_actions} 
        />
        </div>

        {/* 右側：最近の質問テーブル */}
        <div className="bg-white rounded-lg border p-4 shadow-sm">
        <h2 className="text-sm font-bold mb-4">最近の質問生成</h2>
        <RecentQuestionsTable questions={data.recent_questions} />
        </div>

    </div>
    </div>
  );
}
