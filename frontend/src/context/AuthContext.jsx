import { API_BASE_URL } from '../config/api'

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

  // Verify PHP session
  const refreshAuth = useCallback(async () => {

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

  // Check login status when application starts
  useEffect(() => {

    refreshAuth()

  }, [refreshAuth])

  // Logout customer
  const logout = useCallback(async () => {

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

// Custom hook
export function useAuth() {

  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context

}
