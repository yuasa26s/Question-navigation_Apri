"use client";

import MenuCard from '@/features/question/components/flow/MenuCard'
import SearchPanel from '@/features/question/components/flow/SearchPanel'
import Header from '@/features/question/components/flow/Header'
import PersonalDashboard from '@/features/question/components/dashboard/PersonalDashboard'
import { LogoutButton } from '@/features/auth/components/LogoutButton';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
        
        {/* 1. ヘッダーエリア */}
        <div className="mx-auto w-full max-w-[1000px]">
          <Header title="個人ダッシュボード" />
        </div>

        {/* 2. ログアウトボタン */}
        <div className="origin-top-right mb-4">
          <LogoutButton />
        </div>
        
        <div className="flex flex-col items-center">
        {/* 3. アクションエリア（整理カードと検索パネル） */}
        <div className="flex items-start gap-4 h-[120px] mb-2"> 
          <div className="origin-top-left scale-75">
            <MenuCard
              title="困っていることを整理する"
              description="今の状況を言語化して、質問や検索につなげます"
              href="/questions/type"
            />
          </div>
          <div className="origin-top-left scale-[0.70] -ml-4">
            <SearchPanel />
          </div>
        </div>

        {/* 4. データ連動エリア：メインのダッシュボード */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <PersonalDashboard />
        </div>
      </div>
    </div>
  )
}
