import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { fetchMe } from '../auth/authApi'

export const usePaymentStatus = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState({
    planName: '読み込み中...',
    userCount: '確認中...',
    amount: '---',
    nextBilling: '-',
    unit_price: '-',
    userName: '',
    organizationId: '',
  })

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const resData = await fetchMe()
        const profile = resData?.profile
        const org = profile?.organization
        const orgUnitPrice = org?.unit_price ?? 0

        if (org) {
          // 1. バックエンドの get_billing_summary から届いた値を直接取得
          // (Adminでない場合は null が返ってくる
          const activeUserCount = org.active_user_count
          const totalAmount = org.total_amount

          // 2. プラン名の表示用変換
          let displayPlanName = '基本プラン'
          if (org.plan === 'premium') displayPlanName = 'プレミアムプラン'
          if (org.plan === 'trial') displayPlanName = 'トライアル期間'

          setData({
            planName: displayPlanName,
            userCount:
              activeUserCount !== null ? `${activeUserCount}名` : '確認中...',
            amount:
              totalAmount !== null
                ? `${totalAmount.toLocaleString()}円`
                : '---',

            nextBilling: org.current_period_end
              ? new Date(org.current_period_end).toLocaleDateString('ja-JP')
              : '未設定',
            unit_price:
              typeof orgUnitPrice === 'number'
                ? `${orgUnitPrice.toLocaleString()}円`
                : '---',
            userName: resData.email?.split('@')[0] || 'Unknown',
            organizationId: org.id,
          })
        }
      } catch (error: unknown) {
        console.error('Fetch error:', error)
        setError(
          error instanceof Error ? error.message : 'データの取得に失敗しました',
        )
      } finally {
        setLoading(false)
      }
    }
    fetchStatus()
  }, [router])

  return { data, loading, error }
}
