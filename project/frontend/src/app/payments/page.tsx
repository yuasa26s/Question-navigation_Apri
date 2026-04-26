'use client'

import Link from 'next/link'
import { PaymentCard } from '@/features/payment/components/PaymentCard'
import { usePaymentStatus } from '@/features/payment/usePaymentStatus'
import { PaymentHeader } from '@/features/payment/components/PaymentHeader'
import { useStripePayment } from '@/features/payment/useStripePayment'

export default function PaymentsPage() {
  const { data, loading: statusLoading } = usePaymentStatus()
  const { startCheckout, loading: checkoutLoading } = useStripePayment()

  return (
    <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
      <div className="mx-auto max-w-7xl">
        <PaymentHeader />

        <div className="mx-auto max-w-7xl px-10 py-14">
          {/* カードエリア */}
          <section className="grid gap-6 md:grid-cols-3">
            <PaymentCard
              title="月額利用料金"
              value={data.amount}
              sub={`次回請求: ${data.nextBilling}`}
              isLoading={statusLoading}
            />
            <PaymentCard
              title="現在の利用人数"
              value={data.userCount}
              sub="前月比 更新あり"
              isLoading={statusLoading}
            />
            <PaymentCard
              title="現在のプラン"
              value={data.planName}
              sub={`1人あたり月額: ${data.unit_price}`}
              isLoading={statusLoading}
            />
          </section>

          {/* 決済アクション */}
          <section className="mt-16 flex flex-wrap items-center justify-center gap-8">
            <button
              onClick={startCheckout}
              disabled={checkoutLoading}
              className="cursor-pointer rounded-xl bg-[#f1df6d] px-10 py-5 text-lg font-bold text-gray-900 hover:shadow-md disabled:opacity-50"
            >
              {checkoutLoading ? 'Stripeへ接続中...' : '今月の決済に進む'}
            </button>
          </section>

          <div className="mt-24 flex justify-end">
            <Link
              href="/admin/dashboard"
              className="rounded-xl bg-[#d9f99d] px-8 py-4 font-bold text-[#365314] text-gray-900 hover:shadow-md"
            >
              ダッシュボードに戻る
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
