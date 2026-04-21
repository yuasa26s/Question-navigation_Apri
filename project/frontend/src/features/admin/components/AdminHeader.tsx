'use client'

import { useUser } from '@/features/auth/useUser'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import Image from 'next/image'

type Props = {
  title?: string
}

export const AdminHeader = ({
  title = '組織全体ダッシュボード（利用開始からの全データ）',
}: Props) => {
  const { userEmail } = useUser()
  const displayName = userEmail?.split('@')[0] || '読み込み中...'

  return (
    <header className="rounded-xl border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* 左側：タイトル*/}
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
          <div className="flex items-center gap-6">
            <h1 className="border-gray-300 pl-6 text-sm font-bold text-gray-900">
              {title}
            </h1>
          </div>
        </div>

        {/* 右側：ログイン情報と操作 */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-500">ログイン:</span>
            <span className="font-medium text-gray-900">{displayName}</span>
          </div>

          {/* 別で用意されているログアウトボタンをここに配置 */}
          <LogoutButton />
        </div>
      </div>
    </header>
  )
}
