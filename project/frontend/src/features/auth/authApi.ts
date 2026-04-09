/**
 * 接続先URLの解決 (Docker/ブラウザ切り替え)
 */
const getBaseUrl = () => {
  const isServer = typeof window === 'undefined'
  return isServer
    ? process.env.INTERNAL_API_URL || 'http://backend:8000'
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
}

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

  // 先にCSRFを取得
  const csrfToken = await fetchCsrfToken()

  const res = await fetch(`${baseUrl}/api/auth/login/`, {
    method: 'POST',
    credentials: 'include', // バックエンドからのSet-Cookie(JWT)を受け取るために必須
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrfToken, // Djangoのセキュリティチェック用
    },
    body: JSON.stringify({ email, password }),
  })

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw new Error(errorData.detail || 'Login failed')
  }

  return res.json()
}

/**
 * 3. ユーザー情報取得 (疎通確認のメイン)
 */
export async function fetchMe() {
  const baseUrl = getBaseUrl()
  const res = await fetch(`${baseUrl}/api/auth/me/`, {
    method: 'GET',
    credentials: 'include', // ブラウザに保存されたJWT Cookieを自動送信する
  })

  if (!res.ok) {
    throw new Error('Unauthorized')
  }

  return res.json()
}

/**
 * 4. ログアウト
 */
export async function logout() {
  const baseUrl = getBaseUrl()
  const csrfToken = await fetchCsrfToken()

  const res = await fetch(`${baseUrl}/api/auth/logout/`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': csrfToken,
    },
  })

  if (!res.ok) {
    throw new Error('ログアウトに失敗しました')
  }
  return res.json()
}
