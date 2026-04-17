import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
    AlertTriangle, Camera, MapPin, Clock, User, ChevronDown,
    CheckCircle, ArrowUpCircle, UserPlus, FolderOpen, Download,
    Shield, WifiOff, HelpCircle, X, Radio,
} from 'lucide-react'
import { criticalAlerts, speciesDatabase } from '../data/mockData'


type Alert = typeof criticalAlerts[0]

type DateTab = 'Today' | 'Week' | 'Month'
type StatusFilter = 'All' | 'Pending' | 'Reviewing' | 'Escalated' | 'Resolved'

const severityBadge = (s: string) => {
    if (s === 'critical') return <span className="alert-severity-critical">CRITICAL</span>
    if (s === 'high') return <span className="alert-severity-high">HIGH</span>
    if (s === 'medium') return <span className="alert-severity-medium">MEDIUM</span>
    return <span className="alert-severity-low">LOW</span>
}

const statusBadge = (s: string) => {
    const styles: Record<string, { bg: string; color: string; border: string }> = {
        pending: { bg: 'rgba(245,158,11,0.1)', color: '#FCD34D', border: 'rgba(245,158,11,0.25)' },
        reviewing: { bg: 'rgba(0,212,255,0.08)', color: '#67E8F9', border: 'rgba(0,212,255,0.22)' },
        escalated: { bg: 'rgba(244,63,94,0.1)', color: '#FB7185', border: 'rgba(244,63,94,0.25)' },
        resolved: { bg: 'rgba(16,185,129,0.1)', color: '#34D399', border: 'rgba(16,185,129,0.25)' },
    }
    const st = styles[s] || styles.pending
    return (
        <span
            className="mono"
            style={{
                background: st.bg, color: st.color, border: `1px solid ${st.border}`,
                borderRadius: '5px', padding: '2px 7px', fontSize: '10px', fontWeight: 700,
                letterSpacing: '0.06em', textTransform: 'uppercase' as const,
            }}
        >
            {s}
        </span>
    )
}

function AlertTypeIcon({ type }: { type: string }) {
    const common = { size: 16, style: {} }
    if (type === 'IDENTITY_MISMATCH') return <User {...common} style={{ color: '#F43F5E' }} />
    if (type === 'UNKNOWN_SPECIES') return <HelpCircle {...common} style={{ color: '#8B5CF6' }} />
    if (type === 'CAMERA_OFFLINE') return <WifiOff {...common} style={{ color: '#F59E0B' }} />
    return <AlertTriangle {...common} style={{ color: '#64748B' }} />
}

function SnapshotPlaceholder({ alert }: { alert: Alert }) {
    const isMismatch = alert.type === 'IDENTITY_MISMATCH'
    return (
        <div
            className="relative flex-shrink-0 flex flex-col items-center justify-center rounded-lg overflow-hidden"
            style={{
                width: '88px',
                height: '66px',
                background: isMismatch ? 'rgba(244,63,94,0.08)' : '#161D2E',
                border: isMismatch ? '1px solid rgba(244,63,94,0.3)' : '1px solid #1A2436',
            }}
        >
            <Camera size={16} style={{ color: isMismatch ? '#F43F5E' : '#334155' }} />
            {isMismatch && (
                <span
                    className="mono mt-1"
                    style={{ color: '#F43F5E', fontSize: '7px', fontWeight: 700, letterSpacing: '0.08em' }}
                >
                    NO MATCH
                </span>
            )}
            <div
                className="absolute top-0 left-0 right-0 h-full pointer-events-none"
                style={{ background: isMismatch ? 'rgba(244,63,94,0.05)' : 'transparent' }}
            />
        </div>
    )
}

function getSpeciesDetails(alert: Alert) {
    if (alert.speciesId) {
        return speciesDatabase.find((sp) => sp.id === alert.speciesId)
    }
    if (alert.species) {
        return speciesDatabase.find((sp) => sp.name === alert.species)
    }
    return undefined
}

function AlertCard({ alert, onUpdateStatus, onAssign, onDownload }: {
    alert: Alert & { assignee?: string },
    onUpdateStatus: (id: string, status: string) => void,
    onAssign: (alert: Alert & { assignee?: string }) => void,
    onDownload: (id: string) => void
}) {
    const isCritical = alert.severity === 'critical'
    const isMismatch = alert.type === 'IDENTITY_MISMATCH'
    const species = getSpeciesDetails(alert)
    const navigate = useNavigate()

    return (
        <div
            className={isCritical ? 'critical-alert-card' : ''}
            style={!isCritical ? {
                background: '#111827',
                border: '1px solid #1A2436',
                borderRadius: '10px',
                transition: 'border-color 0.2s',
            } : {}}
        >
            <div className="p-4">
                <div className="flex gap-3">
                    {/* Snapshot */}
                    <SnapshotPlaceholder alert={alert} />

                    {/* Middle content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            {severityBadge(alert.severity)}
                            {statusBadge(alert.status)}
                            <AlertTypeIcon type={alert.type} />
                            {isMismatch && (
                                <span
                                    className="mono"
                                    style={{
                                        background: 'rgba(244,63,94,0.12)', color: '#FB7185',
                                        border: '1px solid rgba(244,63,94,0.28)', borderRadius: '5px',
                                        padding: '2px 7px', fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
                                    }}
                                >
                                    IDENTITY MISMATCH
                                </span>
                            )}
                        </div>

                        <div className="text-sm font-semibold mb-1" style={{ color: '#E2E8F0', letterSpacing: '-0.01em' }}>
                            {alert.title}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                            <div className="flex items-center gap-1">
                                <Camera size={10} style={{ color: '#334155' }} />
                                <span className="mono" style={{ color: '#64748B' }}>{alert.cameraId}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <MapPin size={10} style={{ color: '#334155' }} />
                                <span className="text-xs" style={{ color: '#64748B' }}>{alert.zone}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Clock size={10} style={{ color: '#334155' }} />
                                <span className="mono" style={{ color: '#475569' }}>{alert.timestamp}</span>
                            </div>
                        </div>

                        <p className="text-xs leading-relaxed" style={{ color: '#475569' }}>
                            {alert.description}
                        </p>

                        {species && (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span
                                    className="px-2 py-1 rounded-full text-xs font-semibold"
                                    style={{ background: 'rgba(2,132,199,0.12)', color: '#38BDF8' }}
                                >
                                    {species.category.toUpperCase()}
                                </span>
                                <span className="text-xs" style={{ color: '#94A3B8' }}>
                                    {species.name} ({species.scientificName})
                                </span>
                                <span
                                    className="px-2 py-1 rounded-full text-xs font-semibold"
                                    style={{ background: 'rgba(244,63,94,0.1)', color: '#FB7185' }}
                                >
                                    {species.dangerLevel}
                                </span>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 mt-2">
                            <div className="flex items-center gap-1.5">
                                <span className="text-xs" style={{ color: '#475569' }}>Confidence:</span>
                                <span className="mono font-bold" style={{ color: '#00D4FF' }}>{alert.confidence}%</span>
                            </div>
                            {isMismatch && (
                                <div className="flex items-center gap-1.5">
                                    <Shield size={10} style={{ color: '#F43F5E' }} />
                                    <span className="mono" style={{ color: '#F43F5E', fontSize: '10px', fontWeight: 700 }}>
                                        NO MATCH FOUND
                                    </span>
                                </div>
                            )}
                            {alert.assignee && (
                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded" style={{ background: 'rgba(16,185,129,0.1)' }}>
                                    <User size={10} style={{ color: '#10B981' }} />
                                    <span className="text-xs font-semibold" style={{ color: '#34D399' }}>{alert.assignee}</span>
                                </div>
                            )}
                            <span className="mono" style={{ color: '#334155' }}>{alert.id}</span>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-1.5 flex-shrink-0">
                        {alert.status === 'pending' && (
                            <button onClick={() => onUpdateStatus(alert.id, 'reviewing')} className="btn-ghost flex items-center gap-1.5 text-xs">
                                <CheckCircle size={11} />Acknowledge
                            </button>
                        )}
                        {alert.status !== 'escalated' && (
                            <button onClick={() => onUpdateStatus(alert.id, 'escalated')} className="btn-danger flex items-center gap-1.5 text-xs">
                                <ArrowUpCircle size={11} />Escalate
                            </button>
                        )}
                        {!alert.assignee && (
                            <button onClick={() => onAssign(alert)} className="btn-ghost flex items-center gap-1.5 text-xs">
                                <UserPlus size={11} />Assign Ranger
                            </button>
                        )}
                        <button
                            onClick={() => navigate({ to: '/incident/$id', params: { id: alert.id } } as any)}
                            className="btn-ghost flex items-center gap-1.5 text-xs"
                        >
                            <FolderOpen size={11} />View Incident
                        </button>
                        <button onClick={() => onDownload(alert.id)} className="btn-ghost flex items-center gap-1.5 text-xs">
                            <Download size={11} />Download
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function CriticalAlertsPage() {
    const [alertsLocal, setAlertsLocal] = useState<(Alert & { assignee?: string })[]>(criticalAlerts)
    const [dateTab, setDateTab] = useState<DateTab>('Today')
    const [zone, setZone] = useState('All Zones')
    const [severity, setSeverity] = useState('All Severity')
    const [status, setStatus] = useState<StatusFilter>('All')
    const [localCleared, setLocalCleared] = useState(false)
    const [assignModalAlert, setAssignModalAlert] = useState<(Alert & { assignee?: string }) | null>(null)
    const [dispatchNotes, setDispatchNotes] = useState('')
    const [selectedUnit, setSelectedUnit] = useState('Alpha-3')

    const dateTabs: DateTab[] = ['Today', 'Week', 'Month']
    const statusOptions: StatusFilter[] = ['All', 'Pending', 'Reviewing', 'Escalated', 'Resolved']

    const rawAlerts = localCleared ? [] : alertsLocal

    const filteredAlerts = rawAlerts.filter((a) => {
        const matchStatus = status === 'All' || a.status === status.toLowerCase()
        const matchZone = zone === 'All Zones' || a.zone === zone
        const matchSeverity = severity === 'All Severity' || a.severity === severity.toLowerCase()
        return matchStatus && matchZone && matchSeverity
    })

    // Sort: identity mismatch first
    const sorted = [...filteredAlerts].sort((a, b) => {
        if (a.type === 'IDENTITY_MISMATCH' && b.type !== 'IDENTITY_MISMATCH') return -1
        if (b.type === 'IDENTITY_MISMATCH' && a.type !== 'IDENTITY_MISMATCH') return 1
        if (a.severity === 'critical' && b.severity !== 'critical') return -1
        if (b.severity === 'critical' && a.severity !== 'critical') return 1
        return 0
    })

    const criticalCount = rawAlerts.filter((a) => a.severity === 'critical').length
    const handleClearAll = () => setLocalCleared(true)

    const updateStatus = (id: string, status: string) => {
        setAlertsLocal(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    }

    const openAssignModal = (alert: Alert & { assignee?: string }) => {
        setAssignModalAlert(alert)
    }

    const triggerDownload = (id: string) => {
        const fileContent = JSON.stringify(alertsLocal.find(a => a.id === id), null, 2)
        const blob = new Blob([fileContent], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `incident-${id}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="p-5 lg:p-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="page-title">Critical Alerts</h1>
                        <div
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
                            style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.28)' }}
                        >
                            <AlertTriangle size={12} style={{ color: '#F43F5E' }} />
                            <span className="text-xs font-bold" style={{ color: '#FB7185' }}>
                                {criticalCount} Critical
                            </span>
                        </div>
                    </div>
                    <p className="page-subtitle">Identity mismatches, intrusions, and system anomalies requiring immediate action</p>
                </div>
                <button onClick={handleClearAll} className="btn-danger flex items-center gap-1.5 self-start sm:self-auto">
                    <X size={12} />Clear All
                </button>
            </div>

            {/* Filter bar */}
            <div
                className="flex flex-wrap items-center gap-3 p-3 rounded-xl mb-5"
                style={{ background: '#111827', border: '1px solid #1A2436' }}
            >
                {/* Date tabs */}
                <div className="flex items-center rounded-lg overflow-hidden" style={{ border: '1px solid #1A2436' }}>
                    {dateTabs.map((t) => (
                        <button
                            key={t}
                            onClick={() => setDateTab(t)}
                            className="px-3 py-1.5 text-xs font-medium transition-all"
                            style={{
                                background: dateTab === t ? 'rgba(0,212,255,0.1)' : 'transparent',
                                color: dateTab === t ? '#00D4FF' : '#64748B',
                                borderRight: t !== 'Month' ? '1px solid #1A2436' : 'none',
                            }}
                        >
                            {t}
                        </button>
                    ))}
                </div>

                {/* Selects */}
                {[
                    { value: zone, onChange: setZone, options: ['All Zones', 'Zone A', 'Zone B', 'Core Reserve', 'River Edge', 'Hill Sector', 'South Gate'] },
                    { value: severity, onChange: setSeverity, options: ['All Severity', 'Critical', 'High', 'Medium', 'Low'] },
                ].map((sel, i) => (
                    <div key={i} className="relative">
                        <select
                            value={sel.value}
                            onChange={(e) => sel.onChange(e.target.value)}
                            className="pro-input pr-7 appearance-none text-xs"
                            style={{ paddingTop: '5px', paddingBottom: '5px', minWidth: '130px' }}
                        >
                            {sel.options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                        <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
                    </div>
                ))}

                {/* Status filter pills */}
                <div className="flex items-center gap-1 ml-auto flex-wrap">
                    {statusOptions.map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatus(s)}
                            className={`tag-pill${status === s ? ' active' : ''}`}
                            style={{ fontSize: '11px' }}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* Alerts list */}
            {sorted.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20"
                    style={{ background: '#111827', border: '1px solid #1A2436', borderRadius: '12px' }}>
                    <CheckCircle size={36} style={{ color: '#10B981', marginBottom: '12px' }} />
                    <div className="text-sm font-semibold" style={{ color: '#E2E8F0' }}>No alerts match your filters</div>
                    <div className="text-xs mt-1" style={{ color: '#64748B' }}>All clear — adjust filters to see more</div>
                </div>
            ) : (
                <div className="space-y-3">
                    {sorted.map((alert) => (
                        <AlertCard
                            key={alert.id}
                            alert={alert}
                            onUpdateStatus={updateStatus}
                            onAssign={openAssignModal}
                            onDownload={triggerDownload}
                        />
                    ))}
                </div>
            )}

            {/* Ranger Dispatch Modal */}
            {assignModalAlert && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(5, 8, 16, 0.8)', backdropFilter: 'blur(4px)' }}>
                    <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl" style={{ background: '#111827', border: '1px solid #1E293B' }}>
                        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid #1E293B' }}>
                            <div className="flex items-center gap-2">
                                <Radio size={16} style={{ color: '#00D4FF' }} />
                                <h2 className="text-sm font-bold" style={{ color: '#E2E8F0' }}>VHF Radio Dispatch</h2>
                            </div>
                            <button
                                onClick={() => {
                                    setAssignModalAlert(null)
                                    setDispatchNotes('')
                                }}
                                className="text-slate-400 hover:text-white transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-5">
                            <p className="text-xs mb-4" style={{ color: '#94A3B8' }}>
                                No internet coverage in target sector. Dispatch ground unit via VHF radio using the script below.
                            </p>

                            <div className="mb-4">
                                <label className="text-xs font-semibold mb-1.5 block" style={{ color: '#64748B' }}>Select Patrol Unit</label>
                                <select
                                    className="w-full text-sm rounded-lg p-2.5 outline-none"
                                    style={{ background: '#0D1119', border: '1px solid #1E293B', color: '#E2E8F0' }}
                                    value={selectedUnit}
                                    onChange={(e) => setSelectedUnit(e.target.value)}
                                >
                                    <option value="Alpha-3">Unit Alpha-3 (Nearest - 1.2km)</option>
                                    <option value="Bravo-1">Unit Bravo-1 (2.4km)</option>
                                    <option value="Charlie-2">Unit Charlie-2 (4.1km)</option>
                                </select>
                            </div>

                            <div className="mb-4">
                                <label className="text-xs font-semibold mb-1.5 block" style={{ color: '#64748B' }}>Additional Info (Optional)</label>
                                <textarea
                                    value={dispatchNotes}
                                    onChange={(e) => setDispatchNotes(e.target.value)}
                                    placeholder="Type instructions to append to the radio script..."
                                    className="w-full text-sm rounded-lg p-2.5 outline-none resize-none forest-scrollbar"
                                    style={{ background: '#0D1119', border: '1px solid #1E293B', color: '#E2E8F0', minHeight: '60px' }}
                                />
                            </div>

                            <div className="rounded-lg p-4 mb-5" style={{ background: '#0D1119', border: '1px dashed #334155' }}>
                                <div className="text-[10px] font-bold uppercase mb-2" style={{ color: '#00D4FF', letterSpacing: '0.05em' }}>Read over radio channel 4</div>
                                <p className="text-sm leading-relaxed mono whitespace-pre-wrap" style={{ color: '#E2E8F0' }}>
                                    "{selectedUnit}, this is Command. We have a <span style={{ color: '#F43F5E' }}>{assignModalAlert.severity.toUpperCase()}</span> alert. Type: {assignModalAlert.title}.
                                    Proceed immediately to <span style={{ color: '#00D4FF' }}>{assignModalAlert.zone}</span>, Camera {assignModalAlert.cameraId}. Coordinates: 21.14N, 79.08E.{dispatchNotes ? ` ${dispatchNotes.trim()}` : ''} Over."
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setAlertsLocal(prev => prev.map(a => a.id === assignModalAlert.id ? { ...a, assignee: `Unit ${selectedUnit}` } : a))
                                    setAssignModalAlert(null)
                                    setDispatchNotes('')
                                }}
                                className="w-full font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all hover:opacity-90"
                                style={{ background: '#00D4FF', color: '#050810' }}
                            >
                                <Radio size={14} /> Confirm Radio Dispatch
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
