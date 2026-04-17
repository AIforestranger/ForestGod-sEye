import { Link } from '@tanstack/react-router'
import { Lock, ShieldOff, ChevronLeft } from 'lucide-react'
import type { AppRole } from '../blink/client'
import { ROLE_CONFIG } from '../blink/client'
import type { AuthUser } from '../hooks/useAuthContext'

interface Props {
  user: AuthUser
  /** Minimum roles allowed. Empty = no restriction beyond being logged in. */
  allowedRoles?: AppRole[]
  /** If set, also checks a specific permission string */
  permission?: string
  can: (perm: string) => boolean
  children: React.ReactNode
}

export default function AuthGuard({ user, allowedRoles, permission, can, children }: Props) {
  // Check role
  const roleAllowed = !allowedRoles || allowedRoles.length === 0 || allowedRoles.includes(user.role)
  // Check permission
  const permAllowed = !permission || can(permission)

  if (roleAllowed && permAllowed) {
    return <>{children}</>
  }

  // Blocked — show access denied screen
  const userRole = ROLE_CONFIG[user.role]
  const requiredRoles = allowedRoles?.map(r => ROLE_CONFIG[r].label).join(' / ')

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)' }}
      >
        {permission ? (
          <Lock size={28} style={{ color: '#FB7185' }} />
        ) : (
          <ShieldOff size={28} style={{ color: '#FB7185' }} />
        )}
      </div>

      <h2 className="text-xl font-bold mb-2" style={{ color: '#E2E8F0', letterSpacing: '-0.03em' }}>
        Access Restricted
      </h2>
      <p className="text-sm mb-4" style={{ color: '#64748B', maxWidth: '340px', lineHeight: 1.6 }}>
        {permission
          ? `Your role (${userRole.label}) does not have the "${permission}" permission.`
          : `This page requires ${requiredRoles} access. You are signed in as ${userRole.label}.`}
      </p>

      {/* Role badges */}
      {allowedRoles && allowedRoles.length > 0 && (
        <div className="flex items-center gap-2 mb-6 flex-wrap justify-center">
          {allowedRoles.map(r => {
            const cfg = ROLE_CONFIG[r]
            return (
              <span
                key={r}
                className="mono font-bold px-2.5 py-1 rounded-lg text-xs"
                style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
              >
                {cfg.label.toUpperCase()} required
              </span>
            )
          })}
        </div>
      )}

      <div className="flex items-center gap-2">
        <Link to="/">
          <button className="btn-ghost flex items-center gap-1.5 text-sm">
            <ChevronLeft size={14} /> Back to Dashboard
          </button>
        </Link>
      </div>

      {/* Current role indicator */}
      <div
        className="mt-5 flex items-center gap-2 px-3 py-2 rounded-lg"
        style={{ background: userRole.bg, border: `1px solid ${userRole.border}` }}
      >
        <span className="text-xs" style={{ color: '#64748B' }}>Signed in as</span>
        <span
          className="mono font-bold text-xs px-1.5 py-0.5 rounded"
          style={{ background: `${userRole.color}18`, color: userRole.color }}
        >
          {userRole.label.toUpperCase()}
        </span>
        <span className="text-xs" style={{ color: '#64748B' }}>{user.displayName}</span>
      </div>
    </div>
  )
}
