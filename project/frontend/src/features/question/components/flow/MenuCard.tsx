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
      className="w-70 justify-cente. text-centeh-40 block flex flex-col   items-center rounded-lg bg-yellow-200 p-8"
    >
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-2 text-sm">{description}</p>
    </Link>
  )
}

//コンポーネントで箱の形を定義しておくだけで、コ
// コンポーネントを使う側でこう書くだけで済みます。
//tsx<MenuCard
//title="困っていることを整理する"
//description="今の状況を言語化して、質問や検索につなげます"
//href="/questions/type"
///>
