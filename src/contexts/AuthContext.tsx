import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { User, Role } from '@/types/wiki'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  loginWithSSO: () => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const MOCK_USER: User = {
  id: 'mock-user-1',
  email: 'admin@example.com',
  name: 'Admin User',
  role: 'ADMIN' as Role,
  authProvider: 'local',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const stored = sessionStorage.getItem('auth_user')
    if (stored) {
      try {
        return { user: JSON.parse(stored) as User, isAuthenticated: true }
      } catch {
        // ignore malformed stored value
      }
    }
    return { user: null, isAuthenticated: false }
  })

  const login = useCallback(async (email: string, password: string) => {
    void password // placeholder until real API is wired
    // Placeholder: replace with real POST /api/auth/local/login
    const user: User = { ...MOCK_USER, email }
    sessionStorage.setItem('auth_user', JSON.stringify(user))
    sessionStorage.setItem('auth_token', 'mock-jwt-token')
    setState({ user, isAuthenticated: true })
  }, [])

  const loginWithSSO = useCallback(() => {
    // Placeholder: replace with oidc-client-ts redirect
    const user: User = { ...MOCK_USER }
    sessionStorage.setItem('auth_user', JSON.stringify(user))
    sessionStorage.setItem('auth_token', 'mock-jwt-token')
    setState({ user, isAuthenticated: true })
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('auth_user')
    sessionStorage.removeItem('auth_token')
    setState({ user: null, isAuthenticated: false })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, loginWithSSO, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
