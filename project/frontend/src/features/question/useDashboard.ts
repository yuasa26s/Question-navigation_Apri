import { useState, useEffect } from 'react'
import { getBaseUrl } from '@/lib/utils/api'
import { Question } from '@/types/question' 

const baseUrl = getBaseUrl()

export interface DashboardQuestion extends Question {
  title: string;
  date: string;
}

interface DistributionData {
  key: string;
  label: string;
  count: number;
  trend: string;
}

interface ActionStat {
  key: string;
  label: string;
  percent: number;
}

interface DashboardStats {
  total_questions: number;
  block_timing: string;
  block_rate: string;
  block_point: string;
  next_action: string;
  unresolved_count?: number;
}

interface DashboardResponse {
  stats: DashboardStats;
  recent_questions: DashboardQuestion[];
  recent_done_actions: string[];
  distribution: DistributionData[]; 
  action_stats: ActionStat[];
}

export const useDashboard = () => {
  // 1. data に具体的な型を適用
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true)
        
        const res = await fetch(`${baseUrl}/api/dashboard/summary/`, {
          credentials: 'include', 
        })

        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}))
          console.error('Dashboard error:', errorData)
          throw new Error('FETCH_DASHBOARD_FAILED')
        }

        // 2. レスポンスを定義した型で受け取る
        const result: DashboardResponse = await res.json()
        setData(result)
      } catch (err: unknown) {
        // 3. エラー時も unknown として扱い、安全にメッセージを取り出す
        if (err instanceof Error) {
          setError(err.message)
        } else {
          setError('An unexpected error occurred')
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return { data, isLoading, error }
}
