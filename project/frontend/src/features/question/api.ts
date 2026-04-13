import { Question } from '@/types/question'

export async function getQuestion(
  id: string,
  token?: string,
): Promise<Question> {
  // 1. サーバーサイドかクライアントサイドか判定してURLを切り替える
  const isServer = typeof window === 'undefined'
  const baseUrl = isServer
    ? process.env.INTERNAL_API_URL || 'http://backend:8000' // Docker内部通信用
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000' // ブラウザ用

  const url = `${baseUrl}/api/questions/${id}/`

  // メンバーが確認しやすいように詳細なログを仕込む
  console.log(`[DEBUG] Fetching from: ${url} (isServer: ${isServer})`)

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })

    if (!res.ok) {
      // ステータスコードを出すことで、404なのか500なのか切り分けられる
      console.error(
        `[ERROR] API response not OK: ${res.status} ${res.statusText}`,
      )
      throw new Error(`Failed to fetch question: ${res.status}`)
    }

    return await res.json()
  } catch (error) {
    // 接続自体に失敗した場合（Network Error）のログ
    console.error(`[FATAL] Fetch failed for URL: ${url}`, error)
    throw error
  }
}
