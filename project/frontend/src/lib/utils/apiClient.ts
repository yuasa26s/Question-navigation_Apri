import { getBaseUrl } from '@/lib/utils/api'
import { fetchCsrfToken } from '@/features/auth/authApi'

export async function apiClient(endpoint: string, options: RequestInit = {}) {
  const baseUrl = getBaseUrl()
  const url = `${baseUrl}${endpoint}`

  // 1. デフォルト設定の構築
  const defaultOptions: RequestInit = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  }

  // 2. 書き込み系メソッド(POST/PUT/DELETE)ならCSRFトークンを自動付与
  const method = options.method?.toUpperCase() || 'GET'
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(method)) {
    try {
      const csrfToken = await fetchCsrfToken()
      defaultOptions.headers = {
        ...defaultOptions.headers,
        'X-CSRFToken': csrfToken,
      }
    } catch (error) {
      console.error('Failed to fetch CSRF token for secure request:', error)
    }
  }

  // 3. fetch実行
  const response = await fetch(url, defaultOptions)

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))

    if (response.status === 401) {
      throw new Error(errorData.detail || '401 Unauthorized')
    }

    throw new Error(errorData.detail || `API Error: ${response.status}`)
  }

  const data = await response.json()
  return {
    data,
    status: response.status,
  }
}
