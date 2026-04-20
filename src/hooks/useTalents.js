import { useState, useEffect, useCallback } from 'react'
import { talentsAPI } from '../api/talents'

export function useTalents(params = {}) {
  const [talents, setTalents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, currentPage: 1 })

  const fetchTalents = useCallback(async (overrides = {}) => {
    setLoading(true); setError(null)
    try {
      const res = await talentsAPI.getAll({ ...params, ...overrides })
      setTalents(res.data)
      setPagination({ total: res.total, totalPages: res.totalPages, currentPage: res.currentPage })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(params)])

  useEffect(() => { fetchTalents() }, [fetchTalents])

  return { talents, loading, error, pagination, refetch: fetchTalents }
}
