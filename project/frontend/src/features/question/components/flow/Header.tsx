'use client'

import Link from 'next/link'
import { useUser } from '@/features/auth/useUser'

type Props = {
  title?: string
}

export default function Header({ title }: Props) {
  const { userEmail } = useUser()
  const displayName = userEmail?.split('@')[0] || ''

  return (
    <header className="flex items-center justify-between border-b p-1">
      {/* 左側グループ：HOMEとタイトルを密着させる */}
      <div className="flex items-center">
        <Link
          href="/home"
          className="flex items-center gap-2 font-bold transition-opacity hover:opacity-70"
        >
          <span>🌏</span>
          <span>HOME</span>
        </Link>

        {title && <span className="ml-4 text-sm font-bold">{title}</span>}
      </div>

      {/* 右側：ログイン名 */}
      {userEmail && (
        <div className="flex items-center gap-1 pr-2 text-sm">
          <span className="text-gray-500">ログイン</span>
          <span className="font-medium">{displayName}</span>
        </div>
      )}
    </header>
  )
}
