/**
 * 接続先URLの解決 (Docker/ブラウザ切り替え)
 */
export const getBaseUrl = () => {
  const isServer = typeof window === 'undefined'
  // クライアントサイドならブラウザから見える localhost
  // サーバーサイドならコンテナ間通信の名称（backendなど）を使用
  return isServer
    ? process.env.INTERNAL_API_URL || 'http://backend:8000'
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
}
