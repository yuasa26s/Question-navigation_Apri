'use client'

type Props = {
  label: string
  onClick: () => void
  variant?: 'default' | 'secondary'
}

export default function SelectionCard({
  label,
  onClick,
  variant = 'default',
}: Props) {
  const bgClass = variant === 'secondary' ? 'bg-gray-200' : 'bg-white'

  return (
    <button
      onClick={onClick}
      className={`${bgClass} w-55 flex h-32 cursor-pointer items-center justify-center rounded-lg border p-6 text-xl font-bold transition-all hover:opacity-80 active:scale-95`}
    >
      <span className="whitespace-pre-wrap text-center">{label}</span>
    </button>
  )
}
