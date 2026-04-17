import { useEffect, useRef } from 'react'
import { AlertOctagon, AlertTriangle, Info, CheckCircle, X, ChevronRight, Radio } from 'lucide-react'
import type { LiveAlert } from '../hooks/useRealtimeAlerts'
import { Link } from '@tanstack/react-router'

// ── Severity icon + colors ──────────────────────────────────────────────────

function severityConfig(severity: LiveAlert['severity']) {
  switch (severity) {
    case 'critical': return { icon: AlertOctagon, color: '#F43F5E', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.28)', label: 'CRITICAL' }
    case 'high':     return { icon: AlertTriangle, color: '#F59E0B', bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.25)', label: 'HIGH' }
    case 'medium':   return { icon: Info, color: '#8B5CF6', bg: 'rgba(139,92,246,0.07)', border: 'rgba(139,92,246,0.22)', label: 'MED' }
    case 'low':      return { icon: CheckCircle, color: '#10B981', bg: 'rgba(16,185,129,0.07)', border: 'rgba(16,185,129,0.22)', label: 'LOW' }
  }
}

// ── Live Feed Row ───────────────────────────────────────────────────────────

function AlertRow({ alert, onSeen }: { alert: LiveAlert; onSeen: (id: string) => void }) {
  const cfg = severityConfig(alert.severity)
  const Icon = cfg.icon

  useEffect(() => {
    if (alert.isNew) {
      const t = setTimeout(() => onSeen(alert.id), 2500)
      return () => clearTimeout(t)
    }
  }, [alert.id, alert.isNew, onSeen])

  return (
    <div
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-500"
      style={{
        background: alert.isNew ? cfg.bg : 'rgba(17,24,39,0.6)',
        border: `1px solid ${alert.isNew ? cfg.border : '#1A2436'}`,
        boxShadow: alert.isNew && (alert.severity === 'critical' || alert.severity === 'high')
          ? `0 0 12px ${cfg.color}20`
          : 'none',
      }}
    >
      {/* Severity badge */}
      <div
        className="flex items-center gap-1.5 flex-shrink-0 px-2 py-1 rounded-md"
        style={{ background: `${cfg.color}14`, border: `1px solid ${cfg.color}28` }}
      >
        <Icon size={11} style={{ color: cfg.color }} />
        <span className="mono font-bold" style={{ color: cfg.color, fontSize: '9px', letterSpacing: '0.06em' }}>
          {cfg.label}
        </span>
      </div>

      {/* Emoji */}
      {alert.emoji && (
        <span className="text-base leading-none flex-shrink-0">{alert.emoji}</span>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold" style={{ color: alert.isNew ? '#E2E8F0' : '#94A3B8', letterSpacing: '-0.01em' }}>
            {alert.title}
          </span>
          {alert.isNew && (
            <span
              className="px-1.5 py-0.5 rounded-full mono font-bold animate-pulse"
              style={{ background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}30`, fontSize: '8px' }}
            >
              NEW
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          <span className="mono" style={{ color: '#475569', fontSize: '10px' }}>{alert.camera}</span>
          <span style={{ color: '#1E2436' }}>·</span>
          <span className="text-xs" style={{ color: '#475569' }}>{alert.zone}</span>
          <span style={{ color: '#1E2436' }}>·</span>
          <span className="text-xs italic truncate" style={{ color: '#334155' }}>{alert.detail}</span>
        </div>
      </div>

      {/* Confidence + time */}
      <div className="flex-shrink-0 text-right">
        <div className="mono font-bold" style={{ color: cfg.color, fontSize: '11px' }}>{alert.confidence}%</div>
        <div className="mono" style={{ color: '#334155', fontSize: '10px' }}>{alert.time}</div>
      </div>
    </div>
  )
}

// ── Main ticker component ──────────────────────────────────────────────────

interface Props {
  alerts: LiveAlert[]
  onSeen: (id: string) => void
}

export default function RealtimeAlertTicker({ alerts, onSeen }: Props) {
  const feedRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to top when new alerts arrive
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [alerts.length])

  const newCount = alerts.filter(a => a.isNew).length
  const criticalNew = alerts.filter(a => a.isNew && a.severity === 'critical').length

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ border: criticalNew > 0 ? '1px solid rgba(244,63,94,0.3)' : '1px solid #1A2436' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{
          background: criticalNew > 0 ? 'rgba(244,63,94,0.06)' : '#111827',
          borderBottom: `1px solid ${criticalNew > 0 ? 'rgba(244,63,94,0.2)' : '#1A2436'}`,
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center gap-1.5"
            style={{ color: criticalNew > 0 ? '#FB7185' : '#34D399' }}
          >
            <Radio
              size={13}
              className={criticalNew > 0 ? 'animate-pulse' : ''}
            />
            <span className="text-xs font-bold" style={{ letterSpacing: '-0.01em' }}>
              Live AI Detection Feed
            </span>
          </div>
          {newCount > 0 && (
            <span
              className="px-2 py-0.5 rounded-full mono font-bold animate-pulse"
              style={{
                background: criticalNew > 0 ? 'rgba(244,63,94,0.18)' : 'rgba(16,185,129,0.12)',
                color: criticalNew > 0 ? '#FB7185' : '#34D399',
                border: `1px solid ${criticalNew > 0 ? 'rgba(244,63,94,0.3)' : 'rgba(16,185,129,0.25)'}`,
                fontSize: '9px',
              }}
            >
              {newCount} NEW
            </span>
          )}
          <span className="text-xs" style={{ color: '#334155' }}>{alerts.length} events</span>
        </div>
        <Link to="/alerts" className="flex items-center gap-1 text-xs font-medium" style={{ color: '#00D4FF' }}>
          All Alerts <ChevronRight size={11} />
        </Link>
      </div>

      {/* Feed */}
      <div
        ref={feedRef}
        className="overflow-y-auto forest-scrollbar space-y-1.5 p-2.5"
        style={{ maxHeight: '280px', background: '#0D1119' }}
      >
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Radio size={24} style={{ color: '#1A2436' }} />
            <span className="text-xs mt-2" style={{ color: '#334155' }}>Awaiting detections…</span>
          </div>
        ) : (
          alerts.map(alert => (
            <AlertRow key={alert.id} alert={alert} onSeen={onSeen} />
          ))
        )}
      </div>
    </div>
  )
}
