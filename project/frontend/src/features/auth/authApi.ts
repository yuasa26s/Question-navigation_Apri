import { getBaseUrl } from '@/lib/utils/api'
import { apiClient } from '@/lib/utils/apiClient'

/**
 * 1. CSRFトークン取得
 * バックエンドの csrf_token_view から JSON で受け取る
 */
export async function fetchCsrfToken(): Promise<string> {
  const baseUrl = getBaseUrl()
  const res = await fetch(`${baseUrl}/api/auth/csrf/`, {
    method: 'GET',
    credentials: 'include', // Cookie(csrftoken)をブラウザに焼くために必須
  })
  if (!res.ok) throw new Error('CSRF token fetch failed')

  const data = await res.json()
  return data.csrfToken
}

/**
 * 2. ログイン実行
 */
export async function login(email: string, password: string) {
  const baseUrl = getBaseUrl()

  const csrfToken = await fetchCsrfToken()

  const res = await fetch(`${baseUrl}/api/auth/login/`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrfToken,
    },
    body: JSON.stringify({ email, password }),
  })

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw new Error(errorData.detail || 'ログインに失敗しました')
  }

  return await res.json()
}

/**
 * 3. ユーザー情報取得 (疎通確認のメイン)
 */
export async function fetchMe() {
  try {
    const { data } = await apiClient('/api/auth/me/')
    return data
  } catch (error: unknown) {
    console.error('Unauthorized', error)
    throw error
  }
}

/**
 * 4. ログアウト
 */
export async function logout() {
  try {
    const { data } = await apiClient('/api/auth/logout/', {
      method: 'POST',
    })
    return data
  } catch (error: unknown) {
    console.error('ログアウトに失敗しました', error)
    throw error
  }
}
