import { useState } from 'react'
import { fetchCsrfToken } from '../auth/authApi'

export const useStripePayment = () => {
  const [loading, setLoading] = useState(false)

  const startCheckout = async () => {
    setLoading(true)
    try {
      const csrfToken = await fetchCsrfToken()

      // 1. 決済セッション作成エンドポイントを叩く
      const res = await fetch('/api/payments/create-checkout-session/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken,
        },
        credentials: 'include',
      })

      if (!res.ok) throw new Error('決済セッションの作成に失敗しました')

      const { url } = await res.json()

      // 2. Stripeの決済ページへ自動遷移
      if (url) {
        window.location.href = url
      }
    } catch (err) {
      console.error(err)
      alert('エラーが発生しました。時間を置いて再度お試しください。')
    } finally {
      setLoading(false)
    }
  }

  return { startCheckout, loading }
}
