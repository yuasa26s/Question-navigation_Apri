/**
 * 汎用アクションボタンコンポーネント
 * @param label - ボタンのメインテキスト
 * @param description - ラベルの下に表示する補足説明（任意）
 */

import Link from 'next/link'

type Props = {
  label: string
  href: string
  className?: string
  description?: string
}

export default function ActionButton({
  label,
  href,
  className,
  description,
}: Props) {
  return (
    <Link
      href={href}
      className={`${className} inline-block rounded-lg text-center`}
    >
      <p className="text-lg font-bold">{label}</p>
      {description && <p className="mt-1 text-sm opacity-80">{description}</p>}
    </Link>
  )
}
