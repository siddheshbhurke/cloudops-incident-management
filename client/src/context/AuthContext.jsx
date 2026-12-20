import { useEffect, useMemo, useState } from 'react'
import { authService } from '../features/auth/authService.js'
import { authStorage } from '../lib/authStorage.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => authStorage.getToken())
  const [user, setUser] = useState(null)
  const [isRestoring, setIsRestoring] = useState(() => Boolean(authStorage.getToken()))

  useEffect(() => {
    let active = true
    const storedToken = authStorage.getToken()

    if (!storedToken) {
      return () => { active = false }
    }

    authService.getCurrentUser()
      .then((response) => {
        if (active) {
          setUser(response.user)
          setToken(storedToken)
        }
      })
      .catch(() => {
        if (active) {
          authStorage.clearToken()
          setToken(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setIsRestoring(false)
      })

    return () => { active = false }
  }, [])

  useEffect(() => {
    const handleExpiredToken = () => {
      authStorage.clearToken()
      setToken(null)
      setUser(null)
    }

    window.addEventListener('cloudops:auth-expired', handleExpiredToken)
    return () => window.removeEventListener('cloudops:auth-expired', handleExpiredToken)
  }, [])

  const login = async (credentials) => {
    const response = await authService.login(credentials)
    authStorage.setToken(response.token)
    setToken(response.token)
    setUser(response.user)
    return response.user
  }

  const register = async (details) => {
    const response = await authService.register(details)
    authStorage.setToken(response.token)
    setToken(response.token)
    setUser(response.user)
    return response.user
  }

  const logout = () => {
    authStorage.clearToken()
    setToken(null)
    setUser(null)
  }

  const value = useMemo(() => ({
    user,
    token,
    isRestoring,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    logout,
  }), [user, token, isRestoring])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
