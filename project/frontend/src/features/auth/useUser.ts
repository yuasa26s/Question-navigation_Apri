'use client'

import { useState, useEffect } from 'react'

/**
 * 接続先URLの解決 (Docker/ブラウザ切り替え)
 */
const getBaseUrl = () => {
  const isServer = typeof window === 'undefined'
  return isServer
    ? process.env.INTERNAL_API_URL || 'http://backend:8000'
    : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
}

export const useUser = () => {
  const [userEmail, setUserEmail] = useState<string>('')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const baseUrl = getBaseUrl()
        const response = await fetch(`${baseUrl}/api/auth/me/`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        })

        if (response.ok) {
          const data = await response.json()
          setUserEmail(data.email)
        } else if (response.status === 401) {
          console.warn('認証されていません（未ログイン）')
        }
      } catch (error) {
        console.error('User fetch error:', error)
      }
    }
    fetchUser()
  }, [])

  // ヘッダー表示用に加工した名前を返す
  const rawName = userEmail?.split('@')[0] || ''
  const displayName = rawName.includes('.')
    ? rawName.replace('.', ' ')
    : rawName

  return {
    userEmail,
    displayName,
  }
}
