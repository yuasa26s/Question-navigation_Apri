'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, fetchMe } from '../authApi'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('') // エラー表示用
  const router = useRouter()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      // 1. ログイン実行 (内部でCSRF取得も行われる)
      await login(email, password)

      // 2. 疎通確認：自分の情報を取ってみる
      const userData = await fetchMe()
      // --- ガード: 組織が存在するかチェック ---
      const orgName = userData?.profile?.organization?.name || '所属組織なし'
      console.log('ログイン成功！組織:', orgName)

      const role = userData?.profile?.role

      // 3. ロールに応じて遷移先を切り替える
      if (role === 'admin') {
        router.push('/admin/dashboard')
      } else if (role === 'member') {
        router.push('/home')
      } else {
        // 想定外のロール（設定不備など）の場合
        console.error('[ERROR] Unexpected user role:', role)
        // オプションA: エラーメッセージを出して止める
        setError('アカウントの設定に不備があります。管理者に連絡してください。')
        // オプションB: 404ページへ飛ばす
        // router.push("/404");
      }
    } catch (err: unknown) {
      console.error('Login Error:', err)
      if (err instanceof Error) {
        setError('メールアドレスまたはパスワードが正しくありません。')
      } else {
        setError('予期せぬエラーが発生しました。')
      }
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
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />

      <input
        type="password"
        placeholder="パスワード"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />

      <button
        type="submit"
        className="h-12 w-full rounded bg-black text-[16px] font-bold text-white hover:bg-neutral-800"
      >
        ログイン実行
      </button>
    </form>
  )
}
