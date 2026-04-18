import { useState, useEffect } from 'react'
import { Question } from '@/types/question'
import { apiClient } from '@/lib/utils/apiClient'

export interface DashboardQuestion extends Question {
  title: string
  date: string
}

interface DistributionData {
  key: string
  label: string
  count: number
  trend: string
}

interface ActionStat {
  key: string
  label: string
  percent: number
}

interface DashboardStats {
  total_questions: number
  block_timing: string
  block_rate: string
  block_point: string
  next_action: string
  unresolved_count?: number
}

interface DashboardResponse {
  stats: DashboardStats
  recent_questions: DashboardQuestion[]
  recent_done_actions: string[]
  distribution: DistributionData[]
  action_stats: ActionStat[]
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

        const { data: result } = await apiClient('/api/dashboard/summary/')

        setData(result)
      } catch (err: unknown) {
        // 2. apiClient 内で投げられたエラーをキャッチ
        console.error('Dashboard fetch error:', err)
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
