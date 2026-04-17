import { createClient } from '@blinkdotnew/sdk'

/**
 * Forest God's Eye — Blink SDK client
 *
 * Roles:
 *   admin   – full access: all pages, settings, identity DB, incident escalation
 *   monitor – read/respond: dashboard, live feeds, alerts, logs, species, identity (view only)
 *   guest   – read-only: dashboard, species analytics, detection logs (no identity, no settings)
 */
export const blink = createClient({
  projectId: import.meta.env.VITE_BLINK_PROJECT_ID || 'forest-gods-eye',
  publishableKey: import.meta.env.VITE_BLINK_PUBLISHABLE_KEY || 'blnk_pk_rg-9dJpIFvg1j5auKG3PdZ1XdlUiHTnD',
  auth: {
    mode: 'headless',
    roles: {
      admin: {
        permissions: ['*'],
      },
      monitor: {
        permissions: [
          'dashboard.view',
          'live.view',
          'alerts.view',
          'alerts.respond',
          'logs.view',
          'logs.export',
          'species.view',
          'analytics.view',
          'identity.view',
          'incident.view',
          'incident.respond',
        ],
      },
      guest: {
        permissions: [
          'dashboard.view',
          'logs.view',
          'species.view',
          'analytics.view',
        ],
      },
    },
  },
})

/** Typed role values */
export type AppRole = 'admin' | 'monitor' | 'guest'

/** Role display config for badges + UI */
export const ROLE_CONFIG: Record<AppRole, { label: string; color: string; bg: string; border: string; description: string }> = {
  admin: {
    label: 'Admin',
    color: '#FB7185',
    bg: 'rgba(244,63,94,0.12)',
    border: 'rgba(244,63,94,0.28)',
    description: 'Full system access — cameras, alerts, settings, identity DB',
  },
  monitor: {
    label: 'Monitor',
    color: '#00D4FF',
    bg: 'rgba(0,212,255,0.08)',
    border: 'rgba(0,212,255,0.22)',
    description: 'Operational access — live feeds, alerts, incident response',
  },
  guest: {
    label: 'Guest',
    color: '#94A3B8',
    bg: 'rgba(100,116,139,0.1)',
    border: 'rgba(100,116,139,0.22)',
    description: 'Read-only — dashboard, logs, species analytics',
  },
}

/** Demo credentials pre-seeded for each role */
export const DEMO_ACCOUNTS: { role: AppRole; email: string; password: string; name: string; initials: string }[] = [
  { role: 'admin',   email: 'admin@forest.com',   password: 'Admin@FG2026!',   name: 'Ranger Kumar',     initials: 'RK' },
  { role: 'monitor', email: 'monitor@forest.com', password: 'Monitor@FG2026!', name: 'Dr. Priya Sharma', initials: 'PS' },
  { role: 'guest',   email: 'guest@forest.com',   password: 'Guest@FG2026!',   name: 'Guard Raju',       initials: 'GR' },
]

