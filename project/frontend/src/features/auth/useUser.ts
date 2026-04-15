'use client'

import { useState, useEffect } from 'react'
import { apiClient } from '@/lib/utils/apiClient'

export const useUser = () => {
  const [userEmail, setUserEmail] = useState<string>('')
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await apiClient('/api/auth/me/')

        if (data && typeof data === 'object' && 'email' in data) {
          setUserEmail(String(data.email))
          setIsLoggedIn(true)
        }
      } catch (error: unknown) {
        if (error instanceof Error) {
          if (error.message.includes('401')) {
            setIsLoggedIn(false)
          } else {
            console.error('User fetch error:', error.message)
          }
        }
      }
    }
    fetchUser()
  }, [])

  const rawName = userEmail?.split('@')[0] || ''
  const displayName = rawName.includes('.')
    ? rawName.replace('.', ' ')
    : rawName

  return {
    userEmail,
    displayName,
    isLoggedIn,
  }
}
