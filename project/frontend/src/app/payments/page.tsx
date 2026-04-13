import Link from 'next/link'

const paymentCards = [
  {
    title: '利用料金',
    value: '137,000円',
    sub: '次回請求予定日4月30日',
  },
  {
    title: '利用人数',
    value: '65名',
    sub: '前月比+4名',
  },
  {
    title: '現在のプラン',
    value: 'プレミアムプラン',
    sub: '利用開始　2025年11月1日',
  },
]

export default function PaymentsPage() {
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

      <div className="mx-auto max-w-7xl px-10 py-14">
        <section className="grid gap-6 md:grid-cols-3">
          {paymentCards.map((card) => (
            <div
              key={card.title}
              className="rounded-md border border-gray-200 bg-white px-4 py-5 shadow-sm"
            >
              <p className="text-xs font-bold text-gray-700">{card.title}</p>
              <p className="mt-3 text-4xl font-bold text-gray-900">
                {card.value}
              </p>
              <p className="mt-3 text-sm text-gray-400">{card.sub}</p>
            </div>
          ))}
        </section>

        <section className="mt-16 flex flex-wrap items-center justify-center gap-8">
          <button className="rounded-md bg-gray-300 px-10 py-5 text-center text-lg font-bold text-gray-900">
            基本プランに変更
            <br />
            <span className="text-sm font-medium text-gray-700">
              （外部サイトへつながります）
            </span>
          </button>

          <Link
            href="/payments/success"
            className="rounded-md bg-[#f1df6d] px-10 py-5 text-center text-lg font-bold text-gray-900"
          >
            現在のプラン
            <br />
            利用人数を変更
            <br />
            <span className="text-sm font-medium text-gray-700">
              （外部サイトへつながります）
            </span>
          </Link>
        </section>

        <div className="mt-24 flex justify-end">
          <Link
            href="/admin/dashboard"
            className="rounded-md bg-[#a8f08f] px-8 py-4 text-center text-lg font-bold text-gray-900"
          >
            ダッシュボードに戻る
            <br />
            <span className="text-sm font-medium text-gray-700">
              組織全体の状況を確認します
            </span>
          </Link>
        </div>
      </div>
    </main>
  )
}
