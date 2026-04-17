/**
 * Shared auth context — prevents multiple `useAuth()` instances
 * each starting with isLoading: true and re-fetching independently.
 */
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { blink, DEMO_ACCOUNTS } from '../blink/client'
import type { AppRole } from '../blink/client'

export interface AuthUser {
  id: string
  email: string
  displayName: string
  role: AppRole
  initials: string
  avatarUrl?: string
}

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<void>
  signInAsDemo: (role: AppRole) => Promise<void>
  signOut: () => Promise<void>
  clearError: () => void
  isAdmin: boolean
  isMonitor: boolean
  isGuest: boolean
  can: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function parseRole(raw: string | null | undefined): AppRole {
  if (raw === 'admin' || raw === 'monitor' || raw === 'guest') return raw
  return 'guest'
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Safety timeout — never stay loading more than 2s
    const timeout = setTimeout(() => {
      setIsLoading(false)
    }, 2000)

    const unsubscribe = blink.auth.onAuthStateChanged((s) => {
      const localSess = localStorage.getItem('localSessionUser');
      if (localSess) {
        clearTimeout(timeout)
        try {
          setUser(JSON.parse(localSess))
          setIsLoading(false)
          return
        } catch { }
      }

      if (s.user) {
        clearTimeout(timeout)
        const raw = s.user as { id: string; email: string; displayName?: string; role?: string; avatarUrl?: string }
        const role = parseRole(raw.role)
        const displayName = raw.displayName ?? raw.email.split('@')[0]
        setUser({
          id: raw.id,
          email: raw.email,
          displayName,
          role,
          initials: getInitials(displayName),
          avatarUrl: raw.avatarUrl,
        })
        setIsLoading(false)
      } else {
        if (!s.isLoading) {
          clearTimeout(timeout)
          setUser(null)
          setIsLoading(false)
        }
      }
    })

    return () => {
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    setError(null)

    // Check for deactivated account in local user management
    if (typeof window !== 'undefined') {
      try {
        const savedUsersStr = localStorage.getItem('usersList')
        if (savedUsersStr) {
          const usersList = JSON.parse(savedUsersStr)
          const matchedUser = usersList.find((u: any) => u.email === email)
          if (matchedUser) {
            if (matchedUser.active === false) {
              const msg = 'Account is deactivated'
              setError(msg)
              throw new Error(msg)
            }
            if (matchedUser.password) {
              if (matchedUser.password !== password) {
                const msg = 'Incorrect password'
                setError(msg)
                throw new Error(msg)
              }
              const displayName = matchedUser.name || matchedUser.email
              const localUserObj = {
                id: `local_${matchedUser.email}`,
                email: matchedUser.email,
                displayName,
                role: parseRole(matchedUser.role ? matchedUser.role.toLowerCase() : 'guest'),
                initials: getInitials(displayName),
              }
              localStorage.setItem('localSessionUser', JSON.stringify(localUserObj))
              setUser(localUserObj)
              setIsLoading(false)
              return
            }
          }
        }
      } catch (e) {
        // continue if parsing fails
      }
    }

    try {
      await blink.auth.signInWithEmail(email, password)
    } catch (err) {
      if ((err as Error).message === 'Account is deactivated') throw err
      const e = err as { code?: string; message?: string }
      let msg = 'Sign-in failed. Please try again.'
      if (e.code === 'INVALID_CREDENTIALS') msg = 'Incorrect Username or Password.'
      else if (e.code === 'RATE_LIMITED') msg = 'Too many attempts — wait a moment.'
      else if (e.code === 'EMAIL_NOT_VERIFIED') msg = 'Please verify your email first.'
      else if (e.message) msg = e.message
      setError(msg)
      throw new Error(msg)
    }
  }, [])

  const signInAsDemo = useCallback(async (role: AppRole): Promise<void> => {
    setError(null)
    const acct = DEMO_ACCOUNTS.find(a => a.role === role)!
    try {
      await blink.auth.signInWithEmail(acct.email, acct.password)
    } catch {
      try {
        await blink.auth.signUp({
          email: acct.email,
          password: acct.password,
          display_name: acct.name,
          role,
        } as Parameters<typeof blink.auth.signUp>[0])
        await blink.auth.signInWithEmail(acct.email, acct.password)
      } catch (secondErr) {
        const msg = `Demo login failed: ${secondErr instanceof Error ? secondErr.message : 'Unknown error'}`
        setError(msg)
        throw new Error(msg)
      }
    }
  }, [])

  const signOut = useCallback(async (): Promise<void> => {
    if (typeof window !== 'undefined') localStorage.removeItem('localSessionUser')
    await blink.auth.signOut()
    setUser(null)
  }, [])

  const clearError = useCallback(() => setError(null), [])

  const can = useCallback((permission: string): boolean => {
    if (!user) return false
    if (user.role === 'admin') return true
    return blink.auth.can(permission)
  }, [user])

  const value: AuthContextValue = {
    user,
    isLoading,
    error,
    signIn,
    signInAsDemo,
    signOut,
    clearError,
    isAdmin: user?.role === 'admin',
    isMonitor: user?.role === 'monitor',
    isGuest: user?.role === 'guest',
    can,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>')
  return ctx
}
