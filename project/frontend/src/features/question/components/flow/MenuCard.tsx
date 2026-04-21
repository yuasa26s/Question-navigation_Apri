import Link from 'next/link'

//困っていることを整理する」などの大きなカード

// このコンポーネントに渡す情報の種類を定義
type Props = {
  title: string
  description: string
  href: string
}

export default function MenuCard({ title, description, href }: Props) {
  return (
    <Link
      href={href}
      className="
        flex h-40 w-72 cursor-pointer flex-col items-center 
        justify-center rounded-lg bg-[#FFE380] p-8 text-center 
        transition-all
        hover:bg-[#FFD54F] hover:shadow-md
        focus:outline-none focus:ring-4
        focus:ring-yellow-500/50 active:scale-95 active:bg-[#FFC107]
      "
    >
      <p className="text-lg font-extrabold text-gray-900">{title}</p>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-800">
        {description}
      </p>
    </Link>
  )
}
