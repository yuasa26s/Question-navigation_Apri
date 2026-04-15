import { useState, useEffect } from 'react'
import { getBaseUrl } from '@/lib/utils/api'

const baseUrl = getBaseUrl()

export const useDashboard = () => {
  const [data, setData] = useState<any>(null)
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

        const result = await res.json()
        setData(result)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return { data, isLoading, error }
}
