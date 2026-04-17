import { useState } from 'react'
import { Shield, Eye, EyeOff, AlertTriangle, Zap, Lock, User, ChevronRight, Wifi } from 'lucide-react'
import { useAuthContext as useAuth } from '../hooks/useAuthContext'

// ── Animated scanline background ────────────────────────────────────────────
function ForestBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
      {/* Deep dark base */}
      <div style={{ position: 'absolute', inset: 0, background: '#050810' }} />
      {/* Green forest glow */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(16,185,129,0.07) 0%, transparent 70%)',
      }} />
      {/* Blue AI glow bottom */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 60% 40% at 50% 100%, rgba(0,212,255,0.06) 0%, transparent 70%)',
      }} />
      {/* Subtle grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />
      {/* Scanlines */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.06) 3px, rgba(0,0,0,0.06) 4px)',
        pointerEvents: 'none',
      }} />
    </div>
  )
}

// Removed DemoRoleCard per user request

// ── Main login page ───────────────────────────────────────────────────────────
export default function LoginPage() {
  const { signIn, error, clearError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    clearError()
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } catch {
      // error is set in useAuth
    } finally {
      setSubmitting(false)
    }
  }

  const anyLoading = submitting

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <ForestBackground />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* ── Logo + Brand ── */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: 'rgba(0,212,255,0.1)',
              border: '1px solid rgba(0,212,255,0.25)',
              boxShadow: '0 0 32px rgba(0,212,255,0.1)',
            }}
          >
            <Shield size={28} style={{ color: '#00D4FF' }} />
          </div>
          <h1
            className="text-2xl font-bold text-center"
            style={{ color: '#E2E8F0', letterSpacing: '-0.04em', lineHeight: 1.2 }}
          >
            Forest God's Eye
          </h1>
          <p className="text-sm mt-1.5 text-center" style={{ color: '#475569' }}>
            Surveillance Intelligence Platform
          </p>

          {/* System status bar */}
          <div
            className="flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <Wifi size={10} style={{ color: '#34D399' }} />
            <span className="text-xs font-medium" style={{ color: '#34D399' }}>All Systems Operational · AI Engine Active</span>
          </div>
        </div>

        {/* ── Login Card ── */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: '#0D1119',
            border: '1px solid #1A2436',
            boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
          }}
        >
          {/* Error banner */}
          {error && (
            <div
              className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl mb-5"
              style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.28)' }}
            >
              <AlertTriangle size={14} style={{ color: '#FB7185', flexShrink: 0 }} />
              <span className="text-sm" style={{ color: '#FB7185' }}>{error}</span>
            </div>
          )}

          {/* Email / Password form */}
          <form onSubmit={handleSubmit} className="space-y-4 mb-5">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Username
              </label>
              <div className="relative">
                <User size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input
                  type="text"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="ID / Batch No. / Email"
                  className="pro-input w-full !pl-9 text-sm"
                  style={{ height: '42px' }}
                  disabled={anyLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Password
              </label>
              <div className="relative">
                <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="pro-input w-full !pl-9 !pr-9 text-sm"
                  style={{ height: '42px' }}
                  disabled={anyLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5"
                  style={{ color: '#475569' }}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={anyLoading || !email || !password}
              className="w-full btn-primary flex items-center justify-center gap-2 text-sm font-semibold"
              style={{ height: '42px', opacity: (anyLoading || !email || !password) ? 0.5 : 1 }}
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                  Authenticating…
                </>
              ) : (
                <>
                  <Shield size={16} strokeWidth={2.5} fill="currentColor" opacity={0.9} />
                  Sign In to Forest God's Eye
                </>
              )}
            </button>
          </form>

        </div>

        {/* Footer */}
        <p className="text-center text-xs mt-5" style={{ color: '#1E293B' }}>
          v2.4
        </p>
      </div>
    </div>
  )
}

