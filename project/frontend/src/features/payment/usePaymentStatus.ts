import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { fetchMe } from '../auth/authApi'

const PRICE_IDS = {
  PREMIUM: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PREMIUM,
  BASIC: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_BASIC,
};

export const usePaymentStatus = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState({
    planName: '読み込み中...',
    userCount: '0',
    amount: '0',
    nextBilling: '-',
    startDate: '-',
    userName: '',
    organizationId: '',
  })

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const resData = await fetchMe()
        console.log('--- Raw Data from Backend ---', resData)
        const profile = resData?.profile;
        const org = profile?.organization;

        if (org) {
        // 1. プロフィール一覧を確実に取得する
        const allProfiles = (resData.profiles || org.profiles || []) as any[];

        // 2. アクティブユーザーを数える
        const activeUserCount = allProfiles.length > 0
          ? allProfiles.filter((p: any) => p.user?.is_active === true).length
          : 1; // もしリストが空なら、自分自身(1名)として計算させる

        // 3. プラン判定（環境変数と文字の両方でチェック）
        const isPremium = org.plan === 'premium' || org.plan === PRICE_IDS.PREMIUM;
        const unitPrice = isPremium ? 13700 : 5000;
        const totalAmount = unitPrice * activeUserCount;

        setData({
          planName: isPremium ? 'プレミアムプラン' : '基本プラン',
          userCount: `${activeUserCount}名`,
          amount: `${totalAmount.toLocaleString()}円`,
          nextBilling: org.current_period_end 
            ? new Date(org.current_period_end).toLocaleDateString('ja-JP') 
            : '未設定',
          startDate: org.created_at 
            ? new Date(org.created_at).toLocaleDateString('ja-JP') 
            : '未設定',
          userName: resData.email?.split('@')[0] || 'Unknown',
          organizationId: org.id,
        });
      }
      } catch (error: unknown) {
        console.error('Fetch error:', error)
        if (error instanceof Error) {
        setError(error.message);
      } else {
        setError('予期せぬエラーが発生しました');
      }
      } finally {
        setLoading(false)
      }
    }
    fetchStatus()
  }, [router])

  return { data, loading, error }
}
