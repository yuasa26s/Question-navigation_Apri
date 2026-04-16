import { useState, useEffect } from 'react'

export const usePaymentStatus = () => {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({
    planName: '読み込み中...',
    userCount: '0',
    amount: '0',
    nextBilling: '-',
    startDate: '-',
    userName: '',
  })

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('/api/auth/me/')
        if (!response.ok) throw new Error()
        const resData = await response.json()
        const org = resData?.profile?.organization || {
          plan: 'trial',
          user_count: 0,
        }

        setData({
          planName: org.plan === 'premium' ? 'プレミアムプラン' : '基本プラン',
          userCount: `${org.user_count || 0}名`,
          amount: org.plan === 'premium' ? '137,000円' : '50,000円',
          nextBilling: org.current_period_end
            ? new Date(org.current_period_end).toLocaleDateString()
            : '未設定',
          startDate: '2025年11月1日',
          userName: resData.email.split('@')[0],
        })
      } catch (error) {
        console.error('Fetch error:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchStatus()
  }, [])

  return { data, loading }
}
