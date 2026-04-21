import { useStripePayment } from '../useStripePayment'

export const PaymentActionSection = () => {
  const { startCheckout, loading } = useStripePayment()

  return (
    <section className="mt-16 flex flex-wrap items-center justify-center gap-8">
      <button
        onClick={startCheckout}
        disabled={loading}
        className="rounded-md bg-[#f1df6d] px-10 py-5 text-center text-lg font-bold text-gray-900 hover:brightness-95 disabled:opacity-50"
      >
        {loading ? (
          'Stripeへ接続中...'
        ) : (
          <>
            現在のプランで
            <br />
            利用人数・プランを変更
            <br />
            <span className="cursor-pointer text-sm font-medium text-gray-700">
              （外部サイトへつながります）
            </span>
          </>
        )}
      </button>
    </section>
  )
}
