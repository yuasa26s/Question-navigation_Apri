'use client'

import { useEffect, useState } from 'react'
import { fetchMe } from '@/features/auth/authApi'

interface UserData {
  profile: {
    role: string
    organization: {
      name: string
    }
  }
}

export default function AdminDebugPage() {
  const [status, setStatus] = useState('Loading...')
  const [user, setUser] = useState<UserData | null>(null)

  useEffect(() => {
    fetchMe()
      .then((data) => {
        setUser(data)
        setStatus('✅ Auth Success: 認証済みユーザーとして到達しました')
      })
      .catch((err) => {
        console.error(err)
        setStatus(
          '❌ Auth Error: ページ到達後に認証が切れたか、取得に失敗しました',
        )
      })
  }, [])

  return (
    <div className="p-8 font-mono">
      <h1 className="mb-4 text-2xl font-bold">Admin Dashboard (Debug Mode)</h1>

      <div
        className={`rounded border p-4 ${user ? 'bg-green-50' : 'bg-red-50'}`}
      >
        <p className="font-bold">{status}</p>
        {user && (
          <pre className="mt-4 overflow-auto border bg-white p-2 text-xs">
            {JSON.stringify(user, null, 2)}
          </pre>
        )}
      </div>

      <div className="mt-8 text-sm text-gray-500">
        <p>
          ※ この表示が出ていれば、LoginForm からの遷移と Cookie
          保持は成功しています。
        </p>
        <p>※ 500エラーが出る場合は、Django側のログを確認してください。</p>
      </div>
    </div>
  )
}
