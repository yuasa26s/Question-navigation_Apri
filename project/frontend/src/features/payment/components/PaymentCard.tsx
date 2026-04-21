type Props = {
  title: string
  value: string
  sub: string
  isLoading?: boolean
}

export const PaymentCard = ({ title, value, sub, isLoading }: Props) => (
  <div className="rounded-xl border border-gray-200 bg-white px-4 py-5 shadow-sm">
    <p className="text-xs font-bold text-gray-700">{title}</p>
    <p
      className={`mt-3 text-4xl font-bold ${isLoading ? 'animate-pulse text-gray-200' : 'text-gray-900'}`}
    >
      {value}
    </p>
    <p className="mt-3 text-sm text-gray-400">{sub}</p>
  </div>
)
