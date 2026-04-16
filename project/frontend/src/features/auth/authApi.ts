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
 * CSRF取得とヘッダー付与は apiClient が自動で行います
 */
export async function login(email: string, password: string) {
  try {
    const { data } = await apiClient('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    return data
  } catch (error: unknown) {
    console.error('Login failed:', error)
    throw error
  }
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

/**
 * 5. ログアウトせずにログイン画面から再度入ろうとした場合に備える
 */
export const forceLogoutAndClearCookies = async () => {
  try {
    const baseUrl = getBaseUrl()
    await fetch(`$${baseUrl}/api/auth/logout/`, {
      method: 'POST',
      credentials: 'include',
    })
  } finally {
    // フロントエンド側でCookieを上書きして消す
    document.cookie =
      'access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;'
    document.cookie =
      'refresh_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;'
    document.cookie =
      'csrftoken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;'
  }
}
