'use client'

import Link from 'next/link'
import { PaymentHeader } from '@/features/payment/components/PaymentHeader'

export default function PaymentCancelPage() {
  return (
    <main className="min-h-screen bg-[#f5f5f5] px-6 py-8">
      <div className="mx-auto max-w-7xl">
        <PaymentHeader />

        <div className="mx-auto max-w-7xl px-10 py-20">
          <section className="rounded-xl border border-gray-200 bg-white px-8 py-10 text-center shadow-sm">
            <h2 className="text-5xl font-bold text-gray-900">
              お支払い手続きが中断されました。
            </h2>
            <p className="mt-6 text-2xl font-bold text-gray-900">
              お手数ですが、再度プランとご利用人数の選択からお手続きをお願いいたします。
            </p>
          </section>

          <div className="mt-20 flex justify-end">
            <Link
              href="/payments"
              className="cursor-pointer rounded-xl bg-[#FFE380] px-8 py-4 text-center text-lg font-bold text-gray-900 hover:shadow-md"
            >
              もう一度
              <br />
              プラン・人数変更を行う
              <br />
              <span className="text-sm font-medium text-gray-700">
                （お手数ですが、ダッシュボードに戻ります）
              </span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
