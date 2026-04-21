'use client'

import { useRouter } from 'next/navigation'
import { logout } from '../authApi'

export const LogoutButton = () => {
  const router = useRouter()

  const handleLogout = async () => {
    if (!confirm('ログアウトしますか？')) return

    try {
      await logout()

      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
      alert('ログアウトに失敗しました。もう一度お試しください。')
    }
  }

  return (
    <div className="flex justify-end">
      <button
        type="button"
        onClick={handleLogout}
        className="cursor-pointer rounded bg-gray-200 px-4 py-1 text-gray-600 transition hover:bg-gray-300"
      >
        ログアウト
      </button>
    </div>
  )
}
