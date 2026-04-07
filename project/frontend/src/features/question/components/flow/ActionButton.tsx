//「ダッシュボードを見る」のような汎用ボタン
import Link from 'next/link'

//label=ボタンに表示する文字
type Props = {
  label: string
  href: string
}

export default function ActionButton({ label, href }: Props) {
  return (
    <Link href={href} className="block rounded-lg bg-green-200 p-6 text-center">
      <p className="text-lg font-bold">{label}</p>
    </Link>
  )
}
