'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, logout } from '../authApi'

const isValidEmail = (email: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (window.location.search.includes('error=')) {
      router.replace('/login')
    }

    if (!email.trim() || !password.trim()) {
      setError('メールアドレスとパスワードを入力してください。')
      return
    }
    if (password.length < 8) {
      setError('パスワードは8文字以上で入力してください。')
      return
    }
    if (!isValidEmail(email)) {
      setError('有効なメールアドレス形式で入力してください。')
      return
    }

    setIsLoading(true)

    try {
      const data = await login(email, password)
      const { role, organization_name: orgName } = data

      if (!orgName) {
        await logout()
        setError('所属組織が登録されていません。管理者に確認してください。')
        return
      }

      // ロールに応じた遷移
      if (role === 'admin') {
        router.push('/admin/dashboard')
      } else if (role === 'member') {
        router.push('/home')
      } else {
        setError(
          'アクセス権限が正しく設定されていません。管理者に連絡してください。',
        )
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        const msg = err.message

        console.error('Login error detail:', err)

        if (msg.includes('NetworkError') || msg.includes('Failed to fetch')) {
          setError('ネットワークに接続できません。通信環境を確認してください。')
        } else if (msg.includes('Invalid credentials') || msg.includes('401')) {
          setError('メールアドレスまたはパスワードが正しくありません。')
        } else if (
          msg.includes('configuration is incomplete') ||
          msg.includes('400')
        ) {
          setError(
            'アカウントの設定が不完全です。管理者に問い合わせてください。',
          )
        } else if (msg.includes('CSRF')) {
          setError(
            'セキュリティ認証に失敗しました。ページを再読み込みしてください。',
          )
        } else {
          setError(
            `予期せぬエラーが発生しました。しばらく時間を置いてからお試しください。`,
          )
        }
      } else {
        setError('予期せぬエラーが発生しました。')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="rounded border border-red-200 bg-red-50 p-3 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
        </div>
      )}
      <input
        type="email"
        placeholder="email@domain.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={isLoading}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />
      <input
        type="password"
        placeholder="パスワード"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={isLoading}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />
      <button
        type="submit"
        disabled={isLoading}
        className="cursor-pointer h-12 w-full rounded bg-black text-[16px] font-bold text-white hover:bg-neutral-800 disabled:bg-neutral-400"
      >
        {isLoading ? 'ログイン中...' : 'ログイン実行'}
      </button>
    </form>
  )
}
