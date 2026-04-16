'use client'

import { useState } from 'react'
import Link from 'next/link'
import { PaymentCard } from '@/features/payment/components/PaymentCard'
import { usePaymentStatus } from '@/features/payment/usePaymentStatus'
import { PaymentHeader } from '@/features/payment/components/PaymentHeader'

export default function PaymentsPage() {
  const { data, loading } = usePaymentStatus()
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  const handleCheckout = async () => {
    setCheckoutLoading(true)
    try {
      const response = await fetch('/api/payments/checkout/', {
        method: 'POST',
      })
      const resData = await response.json()
      if (resData.url) window.location.href = resData.url
    } catch (error) {
      alert('決済画面の起動に失敗しました。')
    } finally {
      setCheckoutLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f7f7]">
      <PaymentHeader />

      <div className="mx-auto max-w-7xl px-10 py-14">
        {/* カードエリア */}
        <section className="grid gap-6 md:grid-cols-3">
          <PaymentCard
            title="利用料金"
            value={data.amount}
            sub={`次回請求: ${data.nextBilling}`}
            isLoading={loading}
          />
          <PaymentCard
            title="利用人数"
            value={data.userCount}
            sub="前月比 更新あり"
            isLoading={loading}
          />
          <PaymentCard
            title="現在のプラン"
            value={data.planName}
            sub={`利用開始: ${data.startDate}`}
            isLoading={loading}
          />
        </section>

        {/* 決済アクション */}
        <section className="mt-16 flex flex-wrap items-center justify-center gap-8">
          <button
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className="rounded-md bg-[#f1df6d] px-10 py-5 text-lg font-bold text-gray-900 hover:brightness-95 disabled:opacity-50"
          >
            {checkoutLoading ? 'Stripeへ接続中...' : 'プラン・人数を変更する'}
          </button>
        </section>

        <div className="mt-24 flex justify-end">
          <Link
            href="/admin/dashboard"
            className="rounded-md bg-[#a8f08f] px-8 py-4 font-bold text-gray-900"
          >
            ダッシュボードに戻る
          </Link>
        </div>
      </div>
    </main>
  )
}
