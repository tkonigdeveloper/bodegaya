import { createContext, useCallback, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../config.js'
import { authService } from '../services/bff.js'
import { storage } from '../utils/storage.js'

// Estado global de la sesión: token + usuario. Se guarda en localStorage
// para que la sesión sobreviva a un refresco de la página.
export const AuthContext = createContext(null)

const readSession = () => storage.get(STORAGE_KEYS.session, { token: null, user: null })

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const saveSession = useCallback((next) => {
    storage.set(STORAGE_KEYS.session, next)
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
    storage.remove(STORAGE_KEYS.session)
    setSession({ token: null, user: null })
  }, [])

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
