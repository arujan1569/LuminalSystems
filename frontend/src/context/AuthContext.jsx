import { API_BASE_URL, DEMO_MODE } from '../config/api'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshAuth = useCallback(async () => {

    if (DEMO_MODE) {
      setUser(null)
      setLoading(false)
      return null
    }

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/check_session.php`,
        {
          method: 'GET',
          credentials: 'include'
        }
      )

      const result = await response.json()

      if (!response.ok || !result.authenticated) {
        setUser(null)
        return null
      }

      setUser(result.user)
      return result.user

    } catch (error) {

      setUser(null)
      return null

    } finally {

      setLoading(false)

    }

  }, [])

  useEffect(() => {

    refreshAuth()

  }, [refreshAuth])

  const logout = useCallback(async () => {

    if (DEMO_MODE) {
      setUser(null)
      return
    }

    const response = await fetch(
      `${API_BASE_URL}/api/logout.php`,
      {
        method: 'POST',
        credentials: 'include'
      }
    )

    const result = await response.json()

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Logout failed.')
    }

    setUser(null)

  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refreshAuth,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {

  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
