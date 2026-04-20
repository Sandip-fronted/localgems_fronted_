import { useState, useEffect, useCallback } from 'react'
import { authAPI } from '../api/auth'

const TOKEN_KEY = 'lg_token'
const USER_KEY = 'lg_user'

export function useAuth() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null }
  })
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Restore session on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token && !user) {
      authAPI.getMe()
        .then(res => { setUser(res.user); setIsLoggedIn(true) })
        .catch(() => { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY) })
    }
  }, [])

  const login = useCallback(async (email, password) => {
    setLoading(true); setError(null)
    try {
      // Accept either (email, password) or a single object { email, password }
      let payload
      if (email && typeof email === 'object') payload = { email: email.email, password: email.password }
      else payload = { email, password }

      const res = await authAPI.login(payload)
      localStorage.setItem(TOKEN_KEY, res.token)
      localStorage.setItem(USER_KEY, JSON.stringify(res.user))
      setUser(res.user); setIsLoggedIn(true)
      return res.user
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (name, email, password, role = 'user') => {
    setLoading(true); setError(null)
    try {
      // Accept either (name,email,password,role) or a single object { name,email,password,role, ... }
      let payload
      if (name && typeof name === 'object') {
        payload = { ...name }
      } else {
        payload = { name, email, password, role }
      }

      // Normalize role to backend-friendly value (lowercase)
      payload.role = (payload.role || 'user').toString().toLowerCase()

      const res = await authAPI.register(payload)
      localStorage.setItem(TOKEN_KEY, res.token)
      localStorage.setItem(USER_KEY, JSON.stringify(res.user))
      setUser(res.user); setIsLoggedIn(true)
      return res.user
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null); setIsLoggedIn(false)
  }, [])

  return { user, isLoggedIn, loading, error, login, register, logout }
}
