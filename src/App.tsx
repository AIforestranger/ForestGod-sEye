import { lazy } from 'react'
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
} from '@tanstack/react-router'
import { Shield } from 'lucide-react'
import { AuthProvider, useAuthContext } from './hooks/useAuthContext'
import Layout, { AuthGuard } from './components/Layout'
import LoginPage from './pages/LoginPage'

// Lazy-load heavy pages so login→dashboard transition is instant
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const LiveMonitoringPage = lazy(() => import('./pages/LiveMonitoringPage'))
const CriticalAlertsPage = lazy(() => import('./pages/CriticalAlertsPage'))
const DetectionLogsPage = lazy(() => import('./pages/DetectionLogsPage'))
const SpeciesAnalyticsPage = lazy(() => import('./pages/SpeciesAnalyticsPage'))
const SpeciesDetailPage = lazy(() => import('./pages/SpeciesDetailPage'))
const IdentityVerificationPage = lazy(() => import('./pages/IdentityVerificationPage'))
const IncidentDetailsPage = lazy(() => import('./pages/IncidentDetailsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))

// ── Root shell — handles auth gate ──────────────────────────────────────────
function AppShell() {
  const auth = useAuthContext()

  // Auth loading — show branded spinner
  if (auth.isLoading) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-screen gap-5"
        style={{ background: '#050810' }}
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{
            background: 'rgba(0,212,255,0.1)',
            border: '1px solid rgba(0,212,255,0.25)',
            boxShadow: '0 0 32px rgba(0,212,255,0.08)',
          }}
        >
          <Shield size={28} style={{ color: '#00D4FF' }} />
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-current border-t-transparent animate-spin" style={{ color: '#00D4FF' }} />
          <p className="text-sm font-medium" style={{ color: '#475569' }}>Authenticating…</p>
        </div>
      </div>
    )
  }

  // Not authenticated — show login
  if (!auth.user) {
    return <LoginPage />
  }

  // Authenticated — render app with Layout, passing user + signOut
  return <Layout user={auth.user} onSignOut={auth.signOut} />
}

// ── Wrapper that injects AuthGuard around restricted pages ───────────────────
function withAuthGuard(
  Component: React.ComponentType,
  allowedRoles: ('admin' | 'monitor' | 'guest')[],
) {
  return function GuardedPage() {
    const auth = useAuthContext()
    if (!auth.user) return null
    return (
      <AuthGuard user={auth.user} allowedRoles={allowedRoles} can={auth.can}>
        <Component />
      </AuthGuard>
    )
  }
}

// ── Route tree ───────────────────────────────────────────────────────────────
const rootRoute    = createRootRoute({ component: () => <Outlet /> })
const layoutRoute  = createRoute({ getParentRoute: () => rootRoute, id: 'layout', component: AppShell })

const indexRoute   = createRoute({ getParentRoute: () => layoutRoute, path: '/',        component: DashboardPage })
const liveRoute    = createRoute({ getParentRoute: () => layoutRoute, path: '/live',    component: withAuthGuard(LiveMonitoringPage,     ['admin', 'monitor']) })
const alertsRoute  = createRoute({ getParentRoute: () => layoutRoute, path: '/alerts',  component: withAuthGuard(CriticalAlertsPage,     ['admin', 'monitor']) })
const logsRoute    = createRoute({ getParentRoute: () => layoutRoute, path: '/logs',    component: DetectionLogsPage })
const analyticsRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/analytics', component: SpeciesAnalyticsPage })
const speciesRoute = createRoute({ getParentRoute: () => layoutRoute, path: '/species', component: SpeciesDetailPage })
const identityRoute= createRoute({ getParentRoute: () => layoutRoute, path: '/identity',component: withAuthGuard(IdentityVerificationPage, ['admin', 'monitor']) })
const incidentRoute= createRoute({ getParentRoute: () => layoutRoute, path: '/incident/$id', component: withAuthGuard(IncidentDetailsPage, ['admin', 'monitor']) })
const settingsRoute= createRoute({ getParentRoute: () => layoutRoute, path: '/settings',component: withAuthGuard(SettingsPage,            ['admin']) })

const routeTree = rootRoute.addChildren([
  layoutRoute.addChildren([
    indexRoute, liveRoute, alertsRoute, logsRoute,
    analyticsRoute, speciesRoute, identityRoute,
    incidentRoute, settingsRoute,
  ]),
])

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}

function AppRouter() {
  return <RouterProvider router={router} />
}

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}
