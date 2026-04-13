//「ダッシュボードを見る」のような汎用ボタン
import Link from 'next/link'

//label=ボタンに表示する文字
type Props = {
  label: string
  href: string
  className?: string
}

export default function ActionButton({ label, href, className }: Props) {
  return (
    <Link
      href={href}
      className={`${className} inline-block rounded-lg text-center`}
    >
      <p className="text-lg font-bold">{label}</p>
    </Link>
  )
}

//${className}=固定のclassに、外から渡されたclassを追加できるという仕組み
