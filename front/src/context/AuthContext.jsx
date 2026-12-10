import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../config.js'
import { authService } from '../services/bff.js'

// Estado global de la sesión: token + usuario. Se guarda en localStorage
// para que la sesión sobreviva a un refresco de la página.
export const AuthContext = createContext(null)

const readSession = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.session)) ?? { token: null, user: null }
  } catch {
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const saveSession = useCallback((next) => {
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(next))
    setSession(next)
  }, [])

  const login = useCallback(
    async (credentials) => {
      const result = await authService.login(credentials)
      saveSession(result)
      return result.user
    },
    [saveSession],
  )

  const register = useCallback(
    async (payload) => {
      const result = await authService.register(payload)
      saveSession(result)
      return result.user
    },
    [saveSession],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.session)
    setSession({ token: null, user: null })
  }, [])

  // Si el backend responde 401 (token vencido), se cierra la sesión
  useEffect(() => {
    window.addEventListener('auth:expired', logout)
    return () => window.removeEventListener('auth:expired', logout)
  }, [logout])

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token),
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
