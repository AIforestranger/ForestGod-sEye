import { useEffect, useState } from 'react'
import { AlertOctagon, AlertTriangle, X } from 'lucide-react'
import type { LiveAlert } from '../hooks/useRealtimeAlerts'

interface ToastProps {
  alert: LiveAlert
  onDismiss: (id: string) => void
}

function SingleToast({ alert, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(false)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    // Mount animation
    const t1 = setTimeout(() => setVisible(true), 20)
    return () => clearTimeout(t1)
  }, [])

  const handleDismiss = () => {
    setExiting(true)
    setTimeout(() => onDismiss(alert.id), 280)
  }

  const isCritical = alert.severity === 'critical'
  const color = isCritical ? '#F43F5E' : '#F59E0B'
  const bg = isCritical ? 'rgba(244,63,94,0.12)' : 'rgba(245,158,11,0.1)'
  const border = isCritical ? 'rgba(244,63,94,0.35)' : 'rgba(245,158,11,0.3)'
  const Icon = isCritical ? AlertOctagon : AlertTriangle

  return (
    <div
      style={{
        background: '#0D1119',
        border: `1px solid ${border}`,
        borderRadius: '12px',
        boxShadow: `0 8px 32px rgba(0,0,0,0.6), 0 0 20px ${color}18`,
        width: '340px',
        maxWidth: 'calc(100vw - 32px)',
        overflow: 'hidden',
        transform: visible && !exiting ? 'translateX(0) scale(1)' : 'translateX(100%) scale(0.95)',
        opacity: visible && !exiting ? 1 : 0,
        transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), opacity 0.28s ease',
        pointerEvents: 'auto',
      }}
    >
      {/* Critical flash strip at top */}
      <div style={{ height: '3px', background: `linear-gradient(to right, ${color}, ${color}50)` }} />

      <div className="p-3.5">
        {/* Header row */}
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ background: bg, border: `1px solid ${border}` }}
          >
            <Icon size={15} style={{ color }} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
              <span
                className="mono font-bold px-1.5 py-0.5 rounded"
                style={{ background: bg, color, border: `1px solid ${border}`, fontSize: '9px', letterSpacing: '0.06em' }}
              >
                {alert.severity.toUpperCase()}
              </span>
              <span className="mono font-bold animate-pulse" style={{ color, fontSize: '9px' }}>
                ● LIVE
              </span>
            </div>
            <div className="text-sm font-bold leading-tight" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>
              {alert.emoji && <span className="mr-1">{alert.emoji}</span>}
              {alert.title}
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="p-1 rounded-lg flex-shrink-0 transition-colors"
            style={{ color: '#475569', background: '#111827', border: '1px solid #1A2436' }}
          >
            <X size={12} />
          </button>
        </div>

        {/* Detail */}
        <p className="text-xs mt-2 ml-10" style={{ color: '#64748B', lineHeight: 1.5 }}>
          {alert.detail}
        </p>

        {/* Meta row */}
        <div className="flex items-center justify-between mt-2.5 ml-10">
          <div className="flex items-center gap-1.5">
            <span className="mono" style={{ color: '#475569', fontSize: '10px' }}>{alert.camera}</span>
            <span style={{ color: '#1E293B' }}>·</span>
            <span className="text-xs" style={{ color: '#475569' }}>{alert.zone}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="mono font-bold" style={{ color, fontSize: '11px' }}>{alert.confidence}%</span>
            <span className="mono" style={{ color: '#334155', fontSize: '10px' }}>{alert.time}</span>
          </div>
        </div>
      </div>

      {/* Auto-dismiss progress bar */}
      <div style={{ height: '2px', background: '#111827' }}>
        <div
          style={{
            height: '100%',
            background: `linear-gradient(to right, ${color}, ${color}60)`,
            animation: 'toastProgress 5s linear forwards',
          }}
        />
      </div>
    </div>
  )
}

interface ToastContainerProps {
  toasts: LiveAlert[]
  onDismiss: (id: string) => void
}

export default function AlertToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null

  return (
    <div
      style={{
        position: 'fixed',
        top: '68px',
        right: '16px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        pointerEvents: 'none',
      }}
    >
      {toasts.map(toast => (
        <SingleToast key={toast.id} alert={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}
