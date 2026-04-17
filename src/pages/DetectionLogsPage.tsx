import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Search, Download, ChevronDown, ChevronLeft, ChevronRight,
  X, Camera, MapPin, Clock, Activity, Shield, FileText,
} from 'lucide-react'
import { fetchDetectionLogs } from '../lib/api'
import { useQuery } from '../hooks/useDataFetching'
import { LoadingState, ErrorState, EmptyState } from '../components/DataStates'

type Log = any

const PAGE_SIZE = 10

function SpeciesTag({ type }: { type: string }) {
  const cls = `species-tag species-${type}`
  const labels: Record<string, string> = {
    human: 'Human', animal: 'Animal', bird: 'Bird',
    reptile: 'Reptile', unknown: 'Unknown', system: 'System',
  }
  return <span className={cls}>{labels[type] ?? type}</span>
}

function getSeverityBadge(level: string) {
  if (level === 'critical') return <span className="alert-severity-critical">CRITICAL</span>
  if (level === 'high') return <span className="alert-severity-high">HIGH</span>
  if (level === 'medium') return <span className="alert-severity-medium">MEDIUM</span>
  return <span className="alert-severity-low">LOW</span>
}

function getConfidenceColor(c: number) {
  if (c >= 90) return '#10B981'
  if (c >= 75) return '#F59E0B'
  if (c >= 60) return '#00D4FF'
  return '#F43F5E'
}

function IdentityCell({ status }: { status: string }) {
  if (status === 'no_match') return (
    <span className="mono" style={{ color: '#F43F5E', fontSize: '10px', fontWeight: 700 }}>NO MATCH</span>
  )
  if (status === 'matched') return (
    <span className="mono" style={{ color: '#10B981', fontSize: '10px', fontWeight: 700 }}>MATCHED</span>
  )
  return <span className="mono" style={{ color: '#334155', fontSize: '10px' }}>N/A</span>
}

function LogDrawer({ log, onClose }: { log: Log; onClose: () => void }) {
  const navigate = useNavigate({ strict: false })

  const handleExportEntry = () => {
    const fileContent = JSON.stringify(log, null, 2)
    const blob = new Blob([fileContent], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `log-entry-${log.id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleCreateIncident = () => {
    onClose()
    navigate({ to: '/incident/$id', params: { id: log.id } } as any)
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
        onClick={onClose}
      />
      <div
        className="fixed inset-y-0 right-0 z-50 flex flex-col forest-scrollbar"
        style={{
          width: '360px',
          maxWidth: '95vw',
          background: '#111827',
          borderLeft: '1px solid #1E2A3A',
          boxShadow: '-8px 0 32px rgba(0,0,0,0.5)',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #1A2436' }}>
          <div>
            <div className="flex items-center gap-2">
              <FileText size={14} style={{ color: '#00D4FF' }} />
              <span className="font-bold text-sm" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>
                Detection Log
              </span>
            </div>
            <span className="mono mt-0.5 block" style={{ color: '#475569' }}>{log.id}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg"
            style={{ background: 'rgba(100,116,139,0.1)', color: '#64748B' }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Fields */}
        <div className="p-5 space-y-4">
          {/* Snapshot placeholder */}
          <div
            className="w-full rounded-xl flex flex-col items-center justify-center forest-grid-bg"
            style={{ aspectRatio: '16/9', background: '#0D1119', border: '1px solid #1A2436' }}
          >
            <Camera size={24} style={{ color: '#334155' }} />
            <span className="mono mt-2" style={{ color: '#334155', fontSize: '10px' }}>SNAPSHOT</span>
          </div>

          {/* Classification */}
          <div>
            <div className="text-xs font-semibold mb-2" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Classification
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <SpeciesTag type={log.type} />
              <span className="text-sm font-semibold" style={{ color: '#E2E8F0' }}>{log.species}</span>
              <span className="mono font-bold" style={{ color: getConfidenceColor(log.confidence) }}>
                {log.confidence}%
              </span>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Camera', value: log.cameraId, icon: Camera, mono: true },
              { label: 'Zone', value: log.zone, icon: MapPin, mono: false },
              { label: 'Timestamp', value: log.timestamp, icon: Clock, mono: true },
              { label: 'Mode', value: log.mode === 'night' ? 'Night Vision' : 'Day Mode', icon: Activity, mono: false },
              { label: 'Alert Level', value: log.alertLevel.toUpperCase(), icon: Activity, mono: true },
              { label: 'Identity', value: log.identityStatus.toUpperCase(), icon: Shield, mono: true },
            ].map((item) => (
              <div key={item.label} className="px-3 py-2.5 rounded-lg" style={{ background: '#161D2E', border: '1px solid #1A2436' }}>
                <div className="flex items-center gap-1 mb-1">
                  <item.icon size={10} style={{ color: '#334155' }} />
                  <span className="text-xs" style={{ color: '#475569' }}>{item.label}</span>
                </div>
                <span
                  className={item.mono ? 'mono font-semibold' : 'text-xs font-medium'}
                  style={{ color: '#CBD5E1', fontSize: item.mono ? '10px' : '12px' }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {/* Alert severity */}
          <div>
            <div className="text-xs font-semibold mb-2" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Alert Level
            </div>
            {getSeverityBadge(log.alertLevel)}
          </div>

          {/* Actions */}
          <div className="pt-2 space-y-2">
            <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleCreateIncident}>
              <Shield size={12} />Create Incident Report
            </button>
            <button className="btn-ghost w-full flex items-center justify-center gap-2" onClick={handleExportEntry}>
              <Download size={12} />Export Log Entry
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default function DetectionLogsPage() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('All Types')
  const [zoneFilter, setZoneFilter] = useState('All Zones')
  const [modeFilter, setModeFilter] = useState('All Modes')
  const [page, setPage] = useState(0)
  const [selectedLog, setSelectedLog] = useState<Log | null>(null)

  const { data: detectionLogs, isLoading, error, refetch } = useQuery('detectionLogs', fetchDetectionLogs)

  if (isLoading) return <LoadingState message="Fetching detection logs..." />
  if (error) return <ErrorState error={error} onRetry={refetch} />
  if (!detectionLogs || detectionLogs.length === 0) {
    return <EmptyState title="No Detections" description="No detection logs have been recorded yet." />
  }

  const zones = ['All Zones', ...Array.from(new Set(detectionLogs.map((l: any) => l.zone)))]

  const filtered = detectionLogs.filter((l: any) => {
    const matchSearch = search === '' || [l.id, l.species, l.cameraId, l.zone].some((v) =>
      v.toLowerCase().includes(search.toLowerCase())
    )
    const matchType = typeFilter === 'All Types' || l.type === typeFilter.toLowerCase()
    const matchZone = zoneFilter === 'All Zones' || l.zone === zoneFilter
    const matchMode = modeFilter === 'All Modes' || l.mode === modeFilter.toLowerCase()
    return matchSearch && matchType && matchZone && matchMode
  })

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const handleExport = () => {
    const csv = [
      'ID,Timestamp,Camera,Zone,Type,Species,Confidence,Mode,Identity,Alert Level',
      ...filtered.map((l) =>
        [l.id, l.timestamp, l.cameraId, l.zone, l.type, l.species, l.confidence, l.mode, l.identityStatus, l.alertLevel].join(',')
      ),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'detection_logs.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-5 lg:p-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
        <div className="flex-1">
          <h1 className="page-title">Detection Logs</h1>
          <p className="page-subtitle">Complete audit trail of all AI detections across all cameras</p>
        </div>
        <button onClick={handleExport} className="btn-ghost flex items-center gap-2 self-start sm:self-auto">
          <Download size={13} />Export CSV
        </button>
      </div>

      {/* Filters */}
      <div
        className="flex flex-wrap items-center gap-3 p-3 rounded-xl mb-4"
        style={{ background: '#111827', border: '1px solid #1A2436' }}
      >
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569' }} />
          <input
            className="pro-input w-full pl-8 text-xs"
            placeholder="Search by ID, species, camera, zone..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0) }}
          />
        </div>

        {[
          { value: typeFilter, onChange: setTypeFilter, options: ['All Types', 'Human', 'Animal', 'Bird', 'Reptile', 'Unknown', 'System'] },
          { value: zoneFilter, onChange: setZoneFilter, options: zones },
          { value: modeFilter, onChange: setModeFilter, options: ['All Modes', 'Day', 'Night'] },
        ].map((sel, i) => (
          <div key={i} className="relative">
            <select
              value={sel.value}
              onChange={(e) => { sel.onChange(e.target.value); setPage(0) }}
              className="pro-input pr-7 appearance-none text-xs"
              style={{ paddingTop: '5px', paddingBottom: '5px', minWidth: '120px' }}
            >
              {sel.options.map((o) => <option key={o}>{o}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
          </div>
        ))}

        {(search || typeFilter !== 'All Types' || zoneFilter !== 'All Zones' || modeFilter !== 'All Modes') && (
          <button
            className="tag-pill"
            onClick={() => { setSearch(''); setTypeFilter('All Types'); setZoneFilter('All Zones'); setModeFilter('All Modes'); setPage(0) }}
          >
            <X size={10} />Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #1A2436' }}>
        {/* Table header */}
        <div
          className="grid text-xs font-semibold"
          style={{
            background: '#111827',
            borderBottom: '1px solid #1A2436',
            color: '#475569',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            gridTemplateColumns: '2.5rem 8.5rem 6rem 7rem 6rem 9rem 5.5rem 5rem 5.5rem 5.5rem',
            padding: '10px 16px',
          }}
        >
          <span>#</span>
          <span>Timestamp</span>
          <span>Camera ID</span>
          <span>Zone</span>
          <span>Type</span>
          <span>Species</span>
          <span>Confidence</span>
          <span>Mode</span>
          <span>Identity</span>
          <span>Alert</span>
        </div>

        {/* Rows */}
        {paginated.length === 0 ? (
          <div className="py-16 flex flex-col items-center" style={{ background: '#111827' }}>
            <FileText size={32} style={{ color: '#334155', marginBottom: '8px' }} />
            <span className="text-sm" style={{ color: '#475569' }}>No logs match your filters</span>
          </div>
        ) : (
          paginated.map((log, idx) => {
            const globalIdx = page * PAGE_SIZE + idx + 1
            const isEven = idx % 2 === 0
            return (
              <div
                key={log.id}
                className="data-table-row grid items-center cursor-pointer"
                style={{
                  background: isEven ? '#111827' : 'rgba(22,29,46,0.5)',
                  gridTemplateColumns: '2.5rem 8.5rem 6rem 7rem 6rem 9rem 5.5rem 5rem 5.5rem 5.5rem',
                  padding: '9px 16px',
                }}
                onClick={() => setSelectedLog(log)}
              >
                <span className="mono" style={{ color: '#334155' }}>{globalIdx}</span>
                <span className="mono" style={{ color: '#64748B', fontSize: '10px' }}>{log.timestamp.split(' ')[1]}</span>
                <span className="mono font-medium" style={{ color: '#00D4FF', fontSize: '10px' }}>{log.cameraId}</span>
                <span className="text-xs" style={{ color: '#94A3B8' }}>{log.zone}</span>
                <SpeciesTag type={log.type} />
                <span className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{log.species}</span>
                <span className="mono font-bold" style={{ color: getConfidenceColor(log.confidence), fontSize: '11px' }}>
                  {log.confidence}%
                </span>
                <span className={log.mode === 'night' ? 'badge-night' : 'badge-day'}>
                  {log.mode === 'night' ? 'Night' : 'Day'}
                </span>
                <IdentityCell status={log.identityStatus} />
                {getSeverityBadge(log.alertLevel)}
              </div>
            )
          })
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4">
        <span className="text-xs" style={{ color: '#475569' }}>
          Showing <span style={{ color: '#94A3B8' }}>{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)}</span>{' '}
          of <span style={{ color: '#94A3B8' }}>{filtered.length}</span> entries
        </span>
        <div className="flex items-center gap-2">
          <button
            className="btn-ghost flex items-center gap-1.5"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            style={{ opacity: page === 0 ? 0.4 : 1 }}
          >
            <ChevronLeft size={12} />Prev
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className="w-7 h-7 rounded text-xs font-medium transition-all"
                style={{
                  background: page === i ? 'rgba(0,212,255,0.1)' : 'transparent',
                  color: page === i ? '#00D4FF' : '#475569',
                  border: page === i ? '1px solid rgba(0,212,255,0.25)' : '1px solid transparent',
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            className="btn-ghost flex items-center gap-1.5"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            style={{ opacity: page >= totalPages - 1 ? 0.4 : 1 }}
          >
            Next<ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* Log drawer */}
      {selectedLog && <LogDrawer log={selectedLog} onClose={() => setSelectedLog(null)} />}
    </div>
  )
}
