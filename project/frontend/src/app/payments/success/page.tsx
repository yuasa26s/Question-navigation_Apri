'use client'

import Link from 'next/link'
import { PaymentHeader } from '@/features/payment/components/PaymentHeader'

export default function PaymentSuccessPage() {
  return (
    <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
      <div className="mx-auto max-w-7xl">
        {/* 共通コンポーネントを呼び出し */}
        <PaymentHeader />

        <div className="mx-auto max-w-7xl px-10 py-20">
          <section className="rounded-xl border border-gray-200 bg-white px-8 py-10 text-center shadow-sm">
            <h2 className="text-5xl font-bold text-gray-900">
              お支払い手続きが完了しました。
            </h2>
            <p className="mt-6 text-2xl font-bold text-gray-900">
              プランに合わせてより最適な検索とフィードバックが可能となります。
            </p>
          </section>

          <div className="mt-20 flex justify-end">
            <Link
              href="/admin/dashboard"
              className="cursor-pointer rounded-xl bg-[#d9f99d] px-8 py-4 text-center text-lg font-bold text-[#365314] text-gray-900 hover:shadow-md"
            >
              ダッシュボードに戻る
              <br />
              <span className="text-sm font-medium text-gray-700">
                組織全体の利用状況を確認します
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
