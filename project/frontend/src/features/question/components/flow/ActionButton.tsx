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
      className={`${className} cursor-pointer inline-flex flex-col items-center justify-center rounded-lg text-center`}
    >
      <p className="whitespace-pre-wrap text-[13px] font-bold leading-tight">
        {label}
      </p>
      {description && (
        <p className="mt-0.5 text-[10px] leading-none opacity-80">
          {description}
        </p>
      )}
    </Link>
  )
}
