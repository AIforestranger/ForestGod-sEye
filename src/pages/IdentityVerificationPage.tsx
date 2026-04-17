import { useState } from 'react'
import {
  User, Shield, AlertTriangle, Eye, Flag, UserPlus,
  Clock, MapPin, Activity, CheckCircle, XCircle,
} from 'lucide-react'
import { fetchIdentityRecords } from '../lib/api'
import { useQuery } from '../hooks/useDataFetching'
import { LoadingState, ErrorState, EmptyState } from '../components/DataStates'

// Note: Using type any temporarily since mock interface was removed, but for best practice you'd export types in api.ts
type Identity = any

type TabType = 'All' | 'Authorized' | 'Watchlist'

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string; border: string }> = {
    on_duty: { label: 'ON DUTY', bg: 'rgba(16,185,129,0.1)', color: '#34D399', border: 'rgba(16,185,129,0.25)' },
    active: { label: 'ACTIVE', bg: 'rgba(0,212,255,0.08)', color: '#67E8F9', border: 'rgba(0,212,255,0.22)' },
    off_duty: { label: 'OFF DUTY', bg: 'rgba(100,116,139,0.1)', color: '#94A3B8', border: 'rgba(100,116,139,0.22)' },
    alert: { label: 'ALERT', bg: 'rgba(244,63,94,0.12)', color: '#FB7185', border: 'rgba(244,63,94,0.28)' },
  }
  const st = map[status] || map.off_duty
  return (
    <span
      className="mono"
      style={{
        background: st.bg, color: st.color, border: `1px solid ${st.border}`,
        borderRadius: '5px', padding: '2px 7px', fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
      }}
    >
      {st.label}
    </span>
  )
}

function AuthorizedCard({ identity }: { identity: Identity }) {
  const initials = identity.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div
      className="stat-card"
      style={{
        borderLeft: '3px solid #10B981',
        padding: '16px',
      }}
    >
      <div className="flex items-start gap-3 mb-3">
        {/* Avatar */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
          style={{
            background: 'rgba(16,185,129,0.12)',
            border: '1px solid rgba(16,185,129,0.28)',
            color: '#34D399',
          }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <div className="text-sm font-semibold" style={{ color: '#E2E8F0', letterSpacing: '-0.01em' }}>
              {identity.name}
            </div>
            <StatusBadge status={identity.status} />
          </div>
          <div className="text-xs mt-0.5" style={{ color: '#64748B' }}>{identity.role}</div>
        </div>
      </div>

      <div className="space-y-1.5">
        {identity.badge && (
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: '#475569' }}>Badge ID</span>
            <span className="mono font-medium" style={{ color: '#00D4FF', fontSize: '10px' }}>{identity.badge}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs flex items-center gap-1" style={{ color: '#475569' }}>
            <MapPin size={9} />Zone
          </span>
          <span className="text-xs font-medium" style={{ color: '#94A3B8' }}>{identity.zone}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs flex items-center gap-1" style={{ color: '#475569' }}>
            <Clock size={9} />Last Seen
          </span>
          <span className="mono" style={{ color: '#64748B', fontSize: '10px' }}>{identity.lastSeen.split(' ')[1]}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs flex items-center gap-1" style={{ color: '#475569' }}>
            <Activity size={9} />Match Count
          </span>
          <span className="mono font-bold" style={{ color: '#10B981', fontSize: '11px' }}>{identity.matchCount}</span>
        </div>
      </div>

      <div className="mt-3 pt-3 flex items-center gap-1" style={{ borderTop: '1px solid #1A2436' }}>
        <CheckCircle size={11} style={{ color: '#10B981' }} />
        <span className="text-xs font-medium" style={{ color: '#34D399' }}>Authorized Personnel</span>
      </div>
    </div>
  )
}

function UnknownCard({ identity }: { identity: Identity }) {
  const score = (identity as Identity & { suspiciousScore?: number }).suspiciousScore ?? 0
  const appearances = (identity as Identity & { appearances?: number }).appearances ?? 0
  const firstSeen = (identity as Identity & { firstSeen?: string }).firstSeen ?? '—'

  const scoreColor = score >= 80 ? '#F43F5E' : score >= 60 ? '#F59E0B' : '#64748B'

  return (
    <div
      className="critical-alert-card"
      style={{ borderLeft: '3px solid #F43F5E' }}
    >
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          {/* Snapshot placeholder */}
          <div
            className="relative flex-shrink-0 w-16 h-16 rounded-lg flex flex-col items-center justify-center overflow-hidden"
            style={{
              background: 'rgba(244,63,94,0.07)',
              border: '1px solid rgba(244,63,94,0.25)',
            }}
          >
            <User size={20} style={{ color: '#F43F5E' }} />
            <span className="mono mt-1" style={{ color: '#F43F5E', fontSize: '7px', fontWeight: 700, letterSpacing: '0.06em' }}>
              UNKNOWN
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className="mono"
                style={{
                  background: 'rgba(244,63,94,0.12)', color: '#FB7185',
                  border: '1px solid rgba(244,63,94,0.28)', borderRadius: '5px',
                  padding: '2px 7px', fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
                }}
              >
                UNKNOWN
              </span>
              <StatusBadge status={identity.status} />
            </div>
            <div className="text-sm font-semibold" style={{ color: '#E2E8F0', letterSpacing: '-0.01em' }}>
              {identity.name}
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <XCircle size={10} style={{ color: '#F43F5E' }} />
              <span className="text-xs font-semibold" style={{ color: '#F43F5E' }}>NO DATABASE MATCH</span>
            </div>
          </div>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          <div className="px-2.5 py-2 rounded-lg" style={{ background: '#0D1119', border: '1px solid #1A2436' }}>
            <div className="text-xs" style={{ color: '#475569' }}>First Seen</div>
            <div className="mono font-medium" style={{ color: '#CBD5E1', fontSize: '10px' }}>
              {firstSeen.split(' ')[1] ?? firstSeen}
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg" style={{ background: '#0D1119', border: '1px solid #1A2436' }}>
            <div className="text-xs" style={{ color: '#475569' }}>Last Seen</div>
            <div className="mono font-medium" style={{ color: '#CBD5E1', fontSize: '10px' }}>
              {identity.lastSeen.split(' ')[1]}
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg" style={{ background: '#0D1119', border: '1px solid #1A2436' }}>
            <div className="flex items-center gap-1">
              <MapPin size={9} style={{ color: '#334155' }} />
              <span className="text-xs" style={{ color: '#475569' }}>Zone</span>
            </div>
            <div className="text-xs font-medium mt-0.5" style={{ color: '#94A3B8' }}>{identity.zone}</div>
          </div>
          <div className="px-2.5 py-2 rounded-lg" style={{ background: '#0D1119', border: '1px solid #1A2436' }}>
            <div className="text-xs" style={{ color: '#475569' }}>Appearances</div>
            <div className="mono font-bold" style={{ color: '#F43F5E' }}>{appearances}x</div>
          </div>
        </div>

        {/* Suspicious score */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs" style={{ color: '#475569' }}>Suspicious Score</span>
            <span className="mono font-bold" style={{ color: scoreColor }}>{score}/100</span>
          </div>
          <div className="confidence-bar" style={{ height: '5px' }}>
            <div
              className="confidence-fill"
              style={{
                width: `${score}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${scoreColor}88, ${scoreColor})`,
              }}
            />
          </div>
          <div className="text-xs mt-1" style={{ color: '#334155' }}>
            {score >= 80 ? 'HIGH RISK — immediate action required' : score >= 60 ? 'ELEVATED — monitor closely' : 'MODERATE'}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2" style={{ borderTop: '1px solid rgba(244,63,94,0.15)' }}>
          <button className="btn-danger flex items-center gap-1.5 text-xs">
            <Eye size={10} />Review Evidence
          </button>
          <button className="btn-ghost flex items-center gap-1.5 text-xs">
            <Flag size={10} />Report
          </button>
          <button className="btn-ghost flex items-center gap-1.5 text-xs">
            <UserPlus size={10} />Add to Watchlist
          </button>
        </div>
      </div>
    </div>
  )
}

export default function IdentityVerificationPage() {
  const [activeTab, setActiveTab] = useState<TabType>('All')
  const { data: identityRecords, isLoading, error, refetch } = useQuery('identities', fetchIdentityRecords)

  if (isLoading) return <LoadingState message="Loading identity database..." />
  if (error) return <ErrorState error={error} onRetry={refetch} />
  if (!identityRecords || identityRecords.length === 0) {
    return <EmptyState title="No Identities Found" description="The identity database is completely empty." />
  }

  const authorized = identityRecords.filter((r) => r.type === 'authorized')
  const unknown = identityRecords.filter((r) => r.type === 'unknown')
  const watchlist = unknown // same set for demo

  const tabs: { id: TabType; label: string; count: number }[] = [
    { id: 'All', label: 'All', count: identityRecords.length },
    { id: 'Authorized', label: 'Authorized', count: authorized.length },
    { id: 'Watchlist', label: 'Watchlist / Unknown', count: unknown.length },
  ]

  const displayedAuthorized = activeTab === 'All' || activeTab === 'Authorized' ? authorized : []
  const displayedUnknown = activeTab === 'All' || activeTab === 'Watchlist' ? unknown : []

  return (
    <div className="p-5 lg:p-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
        <div className="flex-1">
          <h1 className="page-title">Identity Verification</h1>
          <p className="page-subtitle">Face recognition database — authorized personnel and unknown subjects</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Authorized Personnel', value: authorized.length, color: '#10B981', icon: Shield, bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)' },
          { label: 'Unknown Subjects', value: unknown.length, color: '#F43F5E', icon: AlertTriangle, bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.2)' },
          { label: 'Active Watchlist', value: watchlist.length, color: '#F59E0B', icon: Eye, bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="stat-card"
            style={{ padding: '14px 16px' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs" style={{ color: '#64748B' }}>{stat.label}</span>
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{ background: stat.bg, border: `1px solid ${stat.border}` }}
              >
                <stat.icon size={12} style={{ color: stat.color }} />
              </div>
            </div>
            <div className="metric-value" style={{ fontSize: '26px', color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5 p-1 rounded-xl" style={{ background: '#111827', border: '1px solid #1A2436', width: 'fit-content' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all"
            style={{
              background: activeTab === tab.id ? 'rgba(0,212,255,0.1)' : 'transparent',
              color: activeTab === tab.id ? '#00D4FF' : '#64748B',
              border: activeTab === tab.id ? '1px solid rgba(0,212,255,0.22)' : '1px solid transparent',
            }}
          >
            {tab.label}
            <span
              className="mono px-1.5 py-0.5 rounded"
              style={{
                background: activeTab === tab.id ? 'rgba(0,212,255,0.15)' : 'rgba(100,116,139,0.12)',
                color: activeTab === tab.id ? '#00D4FF' : '#475569',
                fontSize: '9px',
              }}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Authorized section */}
      {displayedAuthorized.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={13} style={{ color: '#10B981' }} />
            <span className="text-sm font-semibold" style={{ color: '#34D399', letterSpacing: '-0.01em' }}>
              Authorized Personnel
            </span>
            <span className="mono" style={{ color: '#334155', fontSize: '10px' }}>{authorized.length} records</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {displayedAuthorized.map((identity) => (
              <AuthorizedCard key={identity.id} identity={identity} />
            ))}
          </div>
        </div>
      )}

      {/* Unknown / Watchlist section */}
      {displayedUnknown.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={13} style={{ color: '#F43F5E' }} />
            <span className="text-sm font-semibold" style={{ color: '#FB7185', letterSpacing: '-0.01em' }}>
              Unknown Subjects & Watchlist
            </span>
            <span className="mono" style={{ color: '#334155', fontSize: '10px' }}>{unknown.length} records</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedUnknown.map((identity) => (
              <UnknownCard key={identity.id} identity={identity} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
