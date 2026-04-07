'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, fetchMe } from '../authApi'

// メールアドレスの形式チェック用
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

    // --- フロントエンド・バリデーション ---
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
      // 1. ログイン実行 (内部でCSRF取得も行われる)
      await login(email, password)

      // 2. 疎通確認：自分の情報を取ってみる
      const userData = await fetchMe()
      // --- ガード: 組織が存在するかチェック ---
      const orgName = userData?.profile?.organization?.name || '所属組織なし'
      if (!orgName) {
        setError(
          '所属組織が登録されていません。管理者に情報の確認を依頼してください。',
        )
        setIsLoading(false)
        // ログアウトボタン実装時にクッキーを消去する処理追加
        return
      }

      const role = userData?.profile?.role

      // 3. ロールに応じて遷移先を切り替える
      if (role === 'admin') {
        router.push('/admin/dashboard')
      } else if (role === 'member') {
        router.push('/home')
      } else {
        // 想定外のロール（設定不備など）の場合
        console.error('[ERROR] Unexpected user role:', role)
        setError(
          'ログインに成功しましたが、アクセス権限が設定されていません。管理者にロール設定を依頼してください。',
        )
      }
    } catch (err: unknown) {
      console.error('Login Error:', err)

      if (err instanceof Error) {
        const message = err.message

        // ネットワークエラーを切り分ける
        if (
          message.includes('NetworkError') ||
          message.includes('Failed to fetch')
        ) {
          setError('ネットワークに接続できません。通信環境を確認してください。')
        }
        // それ以外を「認証エラー」か「予期せぬエラー」にする
        else if (message === 'Invalid credentials') {
          setError('メールアドレスまたはパスワードが正しくありません。')
        } else {
          setError(
            '予期せぬエラーが発生しました。しばらく時間を置いてからお試しください。',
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
        <div className="rounded bg-red-50 p-3 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
        </div>
      )}
      <input
        type="email"
        placeholder="email@domain.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        disabled={isLoading}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />

      <input
        type="password"
        placeholder="パスワード"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        disabled={isLoading}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />

      <button
        type="submit"
        disabled={isLoading}
        className="h-12 w-full rounded bg-black text-[16px] font-bold text-white hover:bg-neutral-800"
      >
        {isLoading ? 'ログイン中...' : 'ログイン実行'}
      </button>
    </form>
  )
}
