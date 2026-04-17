import { Activity, AlertTriangle, RefreshCcw, Database } from 'lucide-react'

export function LoadingState({ message = 'Loading live data...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center animate-pulse">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)' }}>
        <Activity size={24} style={{ color: '#00D4FF' }} />
      </div>
      <h3 className="text-sm font-semibold mb-1" style={{ color: '#E2E8F0' }}>{message}</h3>
      <p className="text-xs max-w-xs" style={{ color: '#64748B' }}>Connecting to database cluster.</p>
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)' }}>
        <AlertTriangle size={24} style={{ color: '#F43F5E' }} />
      </div>
      <h3 className="text-sm font-semibold mb-1" style={{ color: '#E2E8F0' }}>Connection to Live Database Failed</h3>
      <p className="text-xs max-w-sm mb-4" style={{ color: '#94A3B8' }}>
        {error.message}. Ensure the PostgreSQL backend is running and the API is reachable.
      </p>
      {onRetry && (
        <button onClick={onRetry} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all" style={{ background: '#111827', color: '#E2E8F0', border: '1px solid #1E293B' }}>
          <RefreshCcw size={12} /> Retry Connection
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, description, icon: Icon = Database }: { title: string; description: string; icon?: any }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(100,116,139,0.1)', border: '1px solid rgba(100,116,139,0.2)' }}>
        <Icon size={24} style={{ color: '#94A3B8' }} />
      </div>
      <h3 className="text-sm font-semibold mb-1" style={{ color: '#E2E8F0' }}>{title}</h3>
      <p className="text-xs max-w-sm" style={{ color: '#64748B' }}>{description}</p>
    </div>
  )
}
