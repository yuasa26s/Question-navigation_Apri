import { usePaymentStatus } from '../usePaymentStatus'

export const PaymentHeader = () => {
  const { data } = usePaymentStatus()

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <h1 className="text-sm font-bold text-gray-900">決済画面（管理者）</h1>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <span>ログイン</span>
            <span className="font-medium">
              {data.userName || '読み込み中...'}
            </span>
          </div>
          <button className="rounded-md bg-gray-200 px-8 py-2 text-sm font-medium text-gray-700">
            ログアウト
          </button>
        </div>
      </div>
    </header>
  )
}
