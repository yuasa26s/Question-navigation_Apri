'use client'

import MenuCard from '@/features/question/components/flow/MenuCard'
import SearchPanel from '@/features/question/components/flow/SearchPanel'
import Header from '@/features/question/components/flow/Header'
import PersonalDashboard from '@/features/question/components/dashboard/PersonalDashboard'
import { LogoutButton } from '@/features/auth/components/LogoutButton'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* 1. ヘッダーエリア */}
      <div className="mx-auto w-full max-w-[1000px]">
        <Header title="個人ダッシュボード" />

        {/* 2. ログアウトボタン */}
        <div className="mb-2 mt-2 flex justify-end">
          <LogoutButton />
        </div>

        {/* 3. アクションエリア（整理カードと検索パネル） */}
        <div className="mb-2 flex h-[120px] items-start gap-4">
          <div className="origin-top-left scale-75">
            <MenuCard
              title="困っていることを整理する"
              description="今の状況を言語化して、質問や検索につなげます"
              href="/questions/type"
            />
          </div>
          <div className="-ml-10 origin-top-left scale-[0.70]">
            <SearchPanel />
          </div>
        </div>

        {/* 4. データ連動エリア：メインのダッシュボード */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <PersonalDashboard />
        </div>
      </div>
    </div>
  )
}
