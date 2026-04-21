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
  const variantClasses = {
    default: `
      bg-white border-gray-200 text-gray-800 
      hover:border-blue-200 hover:shadow-sm 
      active:border-gray-400 active:bg-gray-50
    `,
    secondary: `
      bg-gray-100 border-gray-200 text-gray-500 opacity-80 
      hover:opacity-100 hover:bg-gray-200 
      active:bg-gray-300
    `,
  }

  return (
    <button
      onClick={onClick}
      className={`
        ${variantClasses[variant]}
        w-55 flex h-32 cursor-pointer items-center 
        justify-center rounded-lg border p-6 
        text-xl font-bold transition-all duration-200
        active:scale-[0.97]
      `}
    >
      <span className="whitespace-pre-wrap text-center">{label}</span>
    </button>
  )
}
