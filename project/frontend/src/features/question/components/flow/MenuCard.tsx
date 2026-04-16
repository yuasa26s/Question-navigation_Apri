import Link from 'next/link'

//困っていることを整理する」などの大きなカード

// このコンポーネントに渡す情報の種類を定義
// このカードにはtitle・description・href・bgColorという4つの情報を渡してください」という約束事
type Props = {
  title: string
  description: string
  href: string
}

export default function MenuCard({ title, description, href }: Props) {
  return (
    <Link
      href={href}
      className="flex h-40 w-72 flex-col items-center justify-center rounded-lg bg-yellow-200 p-8 text-center transition-all hover:bg-yellow-300 hover:shadow-md active:scale-95"
    >
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-2 whitespace-pre-wrap text-sm">{description}</p>
    </Link>
  )
}
