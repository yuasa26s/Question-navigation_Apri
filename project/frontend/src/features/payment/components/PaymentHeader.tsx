import { usePaymentStatus } from '../usePaymentStatus'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import Image from 'next/image'

export const PaymentHeader = () => {
  const { data } = usePaymentStatus()

  return (
    <header className="rounded-xl border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <Image
            src="/images/nabi-logo.png"
            alt="しつもんナビ"
            height={40}
            width={100}
            className="object-contain"
            priority
          />

          <div className="h-6 w-[1px] bg-gray-200"></div>
          <h1 className="text-sm font-bold text-gray-900">
            決済画面（利用人数とプランに応じた月額サブスクリプション）
          </h1>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <span>ログイン</span>
            <span className="font-medium">
              {data.userName || '読み込み中...'}
            </span>
          </div>
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
