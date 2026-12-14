import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"

import api from "../utils/api"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem("pizza_token"))
  const [loading, setLoading] = useState(true)

  const setSession = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem("pizza_token", newToken)
    } else {
      localStorage.removeItem("pizza_token")
    }

    setToken(newToken || null)
    setUser(newUser || null)
    setLoading(false)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      localStorage.removeItem("pizza_token")
      setToken(null)
      setUser(null)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const loadUser = async () => {
      if (!token) {
        if (active) {
          setUser(null)
          setLoading(false)
        }
        return
      }

      setLoading(true)

      try {
        const { data } = await api.get("/auth/me")
        const currentUser = data?.data?.user || data?.data

        if (!currentUser?.id && !currentUser?._id) {
          throw new Error("Invalid user response")
        }

        if (active) {
          setUser(currentUser)
        }
      } catch (error) {
        if (active) {
          localStorage.removeItem("pizza_token")
          setToken(null)
          setUser(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadUser()

    return () => {
      active = false
    }
  }, [token])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        setSession,
        logout,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role?.toLowerCase() === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider")
  }

  return context
}
