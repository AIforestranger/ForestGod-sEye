import { useState, useRef, useEffect, Suspense } from 'react'
import { Outlet, Link, useLocation } from '@tanstack/react-router'
import {
  LayoutDashboard,
  Video,
  AlertTriangle,
  FileText,
  BarChart3,
  UserCheck,
  Folder,
  Settings,
  Shield,
  Bell,
  Search,
  Menu,
  X,
  Camera,
  ChevronDown,
  MapPin,
  Cpu,
  ChevronRight,
  Dna,
  LogOut,
  Lock,
} from 'lucide-react'
import { ROLE_CONFIG } from '../blink/client'
import type { AppRole } from '../blink/client'
import type { AuthUser } from '../hooks/useAuthContext'
import AuthGuard from './AuthGuard'

// ── Nav structure with role gating ──────────────────────────────────────────
interface NavItem {
  path: string
  label: string
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties; className?: string }>
  badge?: number
  allowedRoles?: AppRole[]   // undefined = all roles
}

const NAV_SECTIONS: { section: string; items: NavItem[] }[] = [
  {
    section: 'MONITORING',
    items: [
      { path: '/',        label: 'Dashboard',       icon: LayoutDashboard },
      { path: '/live',    label: 'Live Feeds',       icon: Video,           allowedRoles: ['admin', 'monitor'] },
      { path: '/alerts',  label: 'Critical Alerts',  icon: AlertTriangle,   badge: 5,  allowedRoles: ['admin', 'monitor'] },
    ],
  },
  {
    section: 'ANALYSIS',
    items: [
      { path: '/logs',      label: 'Detection Logs',   icon: FileText  },
      { path: '/analytics', label: 'Species Analytics', icon: BarChart3 },
      { path: '/species',   label: 'Species Database',  icon: Dna       },
      { path: '/identity',  label: 'Identity Check',    icon: UserCheck, allowedRoles: ['admin', 'monitor'] },
    ],
  },
  {
    section: 'SYSTEM',
    items: [
      { path: '/incident/ALT-001', label: 'Incidents', icon: Folder,   allowedRoles: ['admin', 'monitor'] },
      { path: '/settings',         label: 'Settings',  icon: Settings, allowedRoles: ['admin'] },
    ],
  },
]

const PAGE_TITLES: Record<string, string> = {
  '/':         'Dashboard',
  '/live':     'Live Monitoring',
  '/alerts':   'Critical Alerts',
  '/logs':     'Detection Logs',
  '/analytics':'Species Analytics',
  '/species':  'Species Database',
  '/identity': 'Identity Verification',
  '/settings': 'Settings',
}

// ── User menu dropdown ────────────────────────────────────────────────────────
function UserMenu({ user, onSignOut }: { user: AuthUser; onSignOut: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const cfg = ROLE_CONFIG[user.role]

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-2 py-1 rounded-lg transition-colors"
        style={{ color: '#94A3B8' }}
      >
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
          style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.border}`, color: cfg.color }}
        >
          {user.initials}
        </div>
        <div className="hidden md:flex flex-col items-start">
          <span className="text-xs font-medium leading-none" style={{ color: '#94A3B8' }}>{user.displayName}</span>
          <span
            className="mono font-bold leading-none mt-0.5"
            style={{ color: cfg.color, fontSize: '9px', letterSpacing: '0.06em' }}
          >
            {cfg.label.toUpperCase()}
          </span>
        </div>
        <ChevronDown size={11} className="hidden md:block" style={{ color: '#475569' }} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 rounded-xl overflow-hidden z-50"
          style={{
            width: '220px',
            background: '#0D1119',
            border: '1px solid #1A2436',
            boxShadow: '0 16px 48px rgba(0,0,0,0.5)',
          }}
        >
          {/* User info header */}
          <div className="px-4 py-3" style={{ borderBottom: '1px solid #1A2436' }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{ background: `${cfg.color}18`, border: `1px solid ${cfg.border}`, color: cfg.color }}
              >
                {user.initials}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>
                  {user.displayName}
                </div>
                <div className="text-xs truncate" style={{ color: '#475569' }}>{user.email}</div>
              </div>
            </div>
            {/* Role pill */}
            <div className="mt-2.5">
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg mono font-bold text-xs w-full justify-center"
                style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
              >
                <Shield size={10} />
                {cfg.label.toUpperCase()} · {cfg.description.split('—')[0].trim()}
              </span>
            </div>
          </div>

          {/* Permissions summary */}
          <div className="px-4 py-2.5" style={{ borderBottom: '1px solid #1A2436' }}>
            <div className="text-xs font-semibold mb-1.5" style={{ color: '#334155', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Access Level</div>
            <p className="text-xs leading-relaxed" style={{ color: '#475569' }}>{cfg.description}</p>
          </div>

          {/* Sign out */}
          <div className="p-2">
            <button
              onClick={() => { setOpen(false); onSignOut() }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all"
              style={{ color: '#F43F5E' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(244,63,94,0.08)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Lock badge for restricted nav items ──────────────────────────────────────
function LockedNavItem({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <div
      className="flex items-center gap-2.5 mx-3 px-3 py-2 rounded-lg mb-0.5 opacity-40 cursor-not-allowed"
      style={{ color: '#334155' }}
      title={`Requires ${item.allowedRoles?.join(' or ')} role`}
    >
      <Icon size={15} className="flex-shrink-0" />
      <span className="text-sm flex-1" style={{ fontWeight: 400, letterSpacing: '-0.01em' }}>{item.label}</span>
      <Lock size={10} style={{ color: '#334155' }} />
    </div>
  )
}

// ── Page loading skeleton (shown while lazy pages load) ───────────────────────
function PageLoadingSkeleton() {
  return (
    <div className="p-5 lg:p-6 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-6 w-44 rounded-lg mb-2" style={{ background: '#1A2436' }} />
          <div className="h-3.5 w-64 rounded" style={{ background: '#111827' }} />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-8 w-32 rounded-lg" style={{ background: '#111827', border: '1px solid #1A2436' }} />
          <div className="h-8 w-24 rounded-lg" style={{ background: '#1A2436' }} />
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436', minHeight: '110px' }}>
            <div className="flex items-start justify-between mb-3"><div className="w-8 h-8 rounded-lg" style={{ background: '#1A2436' }} /></div>
            <div className="h-7 w-16 rounded mb-2" style={{ background: '#1A2436' }} />
            <div className="h-3 w-20 rounded mb-1" style={{ background: '#1A2436' }} />
            <div className="h-3 w-24 rounded" style={{ background: '#111827' }} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436', minHeight: '280px' }}>
          <div className="h-4 w-36 rounded mb-2" style={{ background: '#1A2436' }} />
          <div className="h-3 w-56 rounded mb-6" style={{ background: '#0D1119' }} />
          <div className="flex items-end gap-2 h-40">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="flex-1 rounded-t" style={{ background: '#1A2436', height: `${30 + (i * 5)}%`, opacity: 0.5 + i * 0.04 }} />
            ))}
          </div>
        </div>
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436', minHeight: '280px' }}>
          <div className="h-4 w-40 rounded mb-2" style={{ background: '#1A2436' }} />
          <div className="h-3 w-48 rounded mb-6" style={{ background: '#0D1119' }} />
          <div className="flex items-center justify-center h-40">
            <div className="w-36 h-36 rounded-full" style={{ background: '#1A2436' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Props for layout ──────────────────────────────────────────────────────────
interface LayoutProps {
  user: AuthUser
  onSignOut: () => void
}

export default function Layout({ user, onSignOut }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const location = useLocation()
  const currentPath = location.pathname

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
  }, [currentPath])

  const pageTitle = PAGE_TITLES[currentPath] ?? (currentPath.startsWith('/incident') ? 'Incident Details' : "Forest God's Eye")

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0D1119' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ width: '240px', background: '#0B0F18', borderRight: '1px solid #1A2436', flexShrink: 0 }}
      >
        {/* Logo */}
        <div
          className="flex items-center justify-between px-5"
          style={{ height: '56px', borderBottom: '1px solid #1A2436', flexShrink: 0 }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.25)' }}
            >
              <Shield size={14} style={{ color: '#00D4FF' }} />
            </div>
            <div>
              <div className="font-bold text-sm leading-none" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>Forest God's Eye</div>
              <div className="text-xs leading-none mt-0.5" style={{ color: '#475569', fontSize: '10px' }}>AI Intelligence</div>
            </div>
          </div>
          <button className="lg:hidden p-1 rounded" onClick={() => setSidebarOpen(false)}>
            <X size={14} style={{ color: '#475569' }} />
          </button>
        </div>

        {/* System status */}
        <div className="px-4 py-3" style={{ borderBottom: '1px solid #1A2436' }}>
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)' }}
          >
            <span className="status-dot online" />
            <span className="text-xs font-medium" style={{ color: '#34D399' }}>All Systems Operational</span>
            <span className="ml-auto mono" style={{ color: '#475569' }}>v2.4</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 forest-scrollbar">
          {NAV_SECTIONS.map((section) => (
            <div key={section.section} className="mb-5">
              <div className="px-5 mb-2 pt-1">
                <span className="nav-section-label">{section.section}</span>
              </div>
              {section.items.map((item) => {
                const Icon = item.icon
                const isActive = currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path))
                // Role check
                const allowed = !item.allowedRoles || item.allowedRoles.includes(user.role)

                if (!allowed) return <LockedNavItem key={item.path} item={item} />

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 mx-3 px-3 py-2 rounded-lg mb-0.5 transition-all duration-150 group ${isActive ? 'sidebar-item-active' : ''}`}
                    style={!isActive ? { color: '#64748B' } : { color: '#00D4FF' }}
                  >
                    <Icon
                      size={15}
                      className="flex-shrink-0"
                      style={isActive ? { color: '#00D4FF' } : {}}
                    />
                    <span
                      className="text-sm flex-1"
                      style={{ fontWeight: isActive ? 500 : 400, letterSpacing: '-0.01em' }}
                    >
                      {item.label}
                    </span>
                    {'badge' in item && item.badge && (
                      <span
                        className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                        style={{ background: 'rgba(244,63,94,0.12)', color: '#FB7185', border: '1px solid rgba(244,63,94,0.22)', fontSize: '10px' }}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight size={12} style={{ color: 'rgba(0,212,255,0.5)' }} />}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar footer — role card + system stats */}
        <div className="p-4" style={{ borderTop: '1px solid #1A2436' }}>
          {/* Role indicator */}
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg mb-2"
            style={{ background: ROLE_CONFIG[user.role].bg, border: `1px solid ${ROLE_CONFIG[user.role].border}` }}
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: `${ROLE_CONFIG[user.role].color}20`, color: ROLE_CONFIG[user.role].color }}
            >
              {user.initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate" style={{ color: '#CBD5E1' }}>{user.displayName}</div>
              <div className="mono font-bold" style={{ color: ROLE_CONFIG[user.role].color, fontSize: '9px', letterSpacing: '0.06em' }}>
                {ROLE_CONFIG[user.role].label.toUpperCase()}
              </div>
            </div>
          </div>

          {/* System quick stats */}
          <div className="rounded-lg p-3 space-y-2" style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Camera size={12} style={{ color: '#475569' }} />
                <span className="text-xs" style={{ color: '#475569' }}>Cameras</span>
              </div>
              <span className="mono font-semibold" style={{ color: '#10B981' }}>10/12</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Cpu size={12} style={{ color: '#475569' }} />
                <span className="text-xs" style={{ color: '#475569' }}>AI Engine</span>
              </div>
              <span className="mono text-xs font-semibold" style={{ color: '#10B981' }}>Active</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <AlertTriangle size={12} style={{ color: '#475569' }} />
                <span className="text-xs" style={{ color: '#475569' }}>Critical Alerts</span>
              </div>
              <span
                className="mono font-semibold px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(244,63,94,0.12)', color: '#FB7185', border: '1px solid rgba(244,63,94,0.2)', fontSize: '10px' }}
              >
                3
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top navbar */}
        <header
          className="flex items-center gap-3 px-4 lg:px-5 flex-shrink-0"
          style={{ height: '56px', background: '#0B0F18', borderBottom: '1px solid #1A2436' }}
        >
          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-1.5 rounded-lg"
            style={{ color: '#64748B' }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={17} />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 flex-1">
            <span className="text-xs" style={{ color: '#334155' }}>Forest God's Eye</span>
            <ChevronRight size={12} style={{ color: '#1E293B' }} />
            <span className="text-sm font-semibold" style={{ color: '#CBD5E1', letterSpacing: '-0.01em' }}>
              {pageTitle}
            </span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <button
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-colors"
              style={{ background: '#111827', border: '1px solid #1A2436', color: '#475569' }}
            >
              <Search size={12} />
              <span>Search...</span>
              <span
                className="ml-1 px-1 rounded mono"
                style={{ background: '#1A2436', color: '#334155', fontSize: '10px' }}
              >
                ⌘K
              </span>
            </button>

            {/* Zone selector */}
            <button
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors"
              style={{ background: '#111827', border: '1px solid #1A2436', color: '#64748B' }}
            >
              <MapPin size={11} />
              All Zones
              <ChevronDown size={11} />
            </button>

            {/* Notifications */}
            <button
              className="relative p-2 rounded-lg transition-colors"
              style={{ color: '#64748B' }}
            >
              <Bell size={16} />
              <span
                className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full text-xs flex items-center justify-center font-bold"
                style={{ background: '#F43F5E', color: '#fff', fontSize: '8px' }}
              >
                3
              </span>
            </button>

            {/* Divider */}
            <div className="w-px h-5 mx-1" style={{ background: '#1A2436' }} />

            {/* User menu */}
            <UserMenu user={user} onSignOut={onSignOut} />
          </div>
        </header>

        {/* Page content */}
        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto forest-scrollbar"
          style={{ background: '#0D1119' }}
        >
          <Suspense fallback={<PageLoadingSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}

// ── Re-export AuthGuard with user props injected ──────────────────────────────
export { AuthGuard }

