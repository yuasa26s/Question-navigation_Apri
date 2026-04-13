import Link from 'next/link'

export default function PaymentCancelPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f7]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-sm font-bold text-gray-900">
            決済画面（管理者）
          </h1>

          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <span>ログイン</span>
              <span className="font-medium">鈴木 ゆり</span>
            </div>

            <button className="rounded-md bg-gray-200 px-8 py-2 text-sm font-medium text-gray-700">
              ログアウト
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-10 py-20">
        <section className="rounded-md border border-gray-200 bg-white px-8 py-10 text-center shadow-sm">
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
            className="rounded-md bg-[#f1df6d] px-8 py-4 text-center text-lg font-bold text-gray-900"
          >
            もう一度
            <br />
            プラン・人数変更を行う
            <br />
            <span className="text-sm font-medium text-gray-700">
              （外部サイトへつながります）
            </span>
          </Link>
        </div>
      </div>
    </main>
  )
}
