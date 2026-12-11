import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import {
  apiRequest,
  clearTokens,
  getAccessToken,
  setTokens,
} from '../lib/api.js'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    const restoreUser = async () => {
      if (!getAccessToken()) {
        if (active) setLoading(false)
        return
      }

      try {
        const data = await apiRequest('/auth/me')
        if (active) setUser(data.user)
      } catch {
        clearTokens()
        if (active) setUser(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    restoreUser()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      clearTokens()
      setUser(null)
    }

    window.addEventListener('at_auth_expired', handleExpired)
    return () => window.removeEventListener('at_auth_expired', handleExpired)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    })
    setTokens({ access: data.accessToken, refresh: data.refreshToken })
    setUser(data.user)
    return data.user
  }, [])

  const signup = useCallback(async (name, email, password, confirmPassword) => {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: { name, email, password, confirmPassword },
      auth: false,
    })
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } catch {
      // Signing out locally should still work when the API is unavailable.
    } finally {
      clearTokens()
      setUser(null)
    }
  }, [])

  const verifyEmail = useCallback(async (token) => {
    await apiRequest('/auth/email/verify', {
      method: 'POST',
      body: { token },
      auth: false,
    })
    return true
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, verifyEmail }),
    [user, loading, login, signup, logout, verifyEmail],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
