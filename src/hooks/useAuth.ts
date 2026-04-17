import { useState, useEffect, useCallback } from 'react'
import { blink, DEMO_ACCOUNTS } from '../blink/client'
import type { AppRole } from '../blink/client'
// BlinkAuthError types - handled via duck typing since not exported in this SDK version

export interface AuthUser {
  id: string
  email: string
  displayName: string
  role: AppRole
  initials: string
  avatarUrl?: string
}

interface AuthState {
  user: AuthUser | null
  isLoading: boolean
  error: string | null
}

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

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, isLoading: true, error: null })

  // ── Auth state listener ────────────────────────────────────────────────
  useEffect(() => {
    // Safety timeout — never stay loading more than 2s
    const timeout = setTimeout(() => {
      setState(prev => prev.isLoading ? { ...prev, isLoading: false } : prev)
    }, 2000)

    const unsubscribe = blink.auth.onAuthStateChanged((s) => {
      if (s.user) {
        clearTimeout(timeout)
        const raw = s.user as { id: string; email: string; displayName?: string; role?: string; avatarUrl?: string }
        const role = parseRole(raw.role)
        const displayName = raw.displayName ?? raw.email.split('@')[0]
        setState({
          user: {
            id: raw.id,
            email: raw.email,
            displayName,
            role,
            initials: getInitials(displayName),
            avatarUrl: raw.avatarUrl,
          },
          isLoading: false,
          error: null,
        })
      } else {
        // Only set isLoading to false, never back to true
        if (!s.isLoading) {
          clearTimeout(timeout)
          setState(prev => ({ ...prev, user: null, isLoading: false }))
        }
      }
    })
    return () => {
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [])

  // ── Sign in with email/password ────────────────────────────────────────
  const signIn = useCallback(async (email: string, password: string): Promise<void> => {
    setState(prev => ({ ...prev, error: null }))
    try {
      await blink.auth.signInWithEmail(email, password)
    } catch (err) {
      const e = err as { code?: string; message?: string }
      let msg = 'Sign-in failed. Please try again.'
      if (e.code === 'INVALID_CREDENTIALS') msg = 'Incorrect Username or Password.'
      else if (e.code === 'RATE_LIMITED') msg = 'Too many attempts — wait a moment.'
      else if (e.code === 'EMAIL_NOT_VERIFIED') msg = 'Please verify your email first.'
      else if (e.message) msg = e.message
      setState(prev => ({ ...prev, error: msg }))
      throw new Error(msg)
    }
  }, [])

  // ── Demo login — create account if needed, then sign in ───────────────
  const signInAsDemo = useCallback(async (role: AppRole): Promise<void> => {
    setState(prev => ({ ...prev, error: null }))
    const acct = DEMO_ACCOUNTS.find(a => a.role === role)!
    try {
      await blink.auth.signInWithEmail(acct.email, acct.password)
    } catch (firstErr) {
      // Account might not exist yet — auto-register it
      try {
        await blink.auth.signUp({
          email: acct.email,
          password: acct.password,
          display_name: acct.name,
          role,
        } as Parameters<typeof blink.auth.signUp>[0])
        // Then sign in
        await blink.auth.signInWithEmail(acct.email, acct.password)
      } catch (secondErr) {
        const msg = `Demo login failed: ${secondErr instanceof Error ? secondErr.message : 'Unknown error'}`
        setState(prev => ({ ...prev, error: msg }))
        throw new Error(msg)
      }
    }
  }, [])

  // ── Sign out ───────────────────────────────────────────────────────────
  const signOut = useCallback(async (): Promise<void> => {
    await blink.auth.signOut()
    setState({ user: null, isLoading: false, error: null })
  }, [])

  // ── Role helpers ───────────────────────────────────────────────────────
  const isAdmin = state.user?.role === 'admin'
  const isMonitor = state.user?.role === 'monitor'
  const isGuest = state.user?.role === 'guest'

  const can = useCallback((permission: string): boolean => {
    if (!state.user) return false
    if (state.user.role === 'admin') return true
    return blink.auth.can(permission)
  }, [state.user])

  const clearError = useCallback(() => setState(prev => ({ ...prev, error: null })), [])

  return { ...state, signIn, signInAsDemo, signOut, isAdmin, isMonitor, isGuest, can, clearError }
}
