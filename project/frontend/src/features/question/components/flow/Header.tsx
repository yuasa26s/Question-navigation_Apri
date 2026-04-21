'use client'

import Link from 'next/link'
import { useUser } from '@/features/auth/useUser'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { LuGlobe } from 'react-icons/lu'
import Image from 'next/image'

type Props = {
  title?: React.ReactNode
}

export default function Header({ title }: Props) {
  const { userEmail } = useUser()
  const displayName = userEmail?.split('@')[0] || '読み込み中...'

  return (
    <header className="rounded-xl border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* 左側グループ：ロゴ・HOMEボタン・タイトル */}
        <div className="flex items-center gap-4">
          <Image
            src="/images/nabi-logo.png"
            alt="しつもんナビ"
            height={40}
            width={100}
            className="object-contain"
            priority
          />

          <div className="h-6 w-[1px] bg-gray-200"></div>

          <Link
            href="/home"
            className="flex items-center justify-center gap-1.5 rounded-md bg-[#E6F2FF] px-4 py-1.5 text-sm font-bold text-[#004BB1] transition-all hover:bg-[#B6E5FF] active:scale-95"
          >
            <LuGlobe className="shrink-0" size={16} />
            <span className="translate-y-[0.5px] leading-none">HOME</span>
          </Link>

          {title && (
            <span className="ml-2 border-l border-gray-300 pl-4 text-sm font-bold text-gray-600">
              {title}
            </span>
          )}
        </div>

        {/* 右側：ログイン情報と操作 */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">ログイン:</span>
            <span className="font-medium text-gray-900">{displayName}</span>
          </div>

          {/* ログアウトボタン配置 */}
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
