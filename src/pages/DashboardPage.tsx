import { useState, useEffect, useRef } from 'react'
import { Link } from '@tanstack/react-router'
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line,
} from 'recharts'
import {
  Camera, Cpu, AlertTriangle, User, Footprints, HelpCircle,
  TrendingUp, TrendingDown, AlertOctagon, ChevronRight, Activity,
  ArrowUpRight, X, Shield, MapPin, Clock, Zap, Leaf, Eye,
  Info, ExternalLink,
} from 'lucide-react'
import {
  hourlyDetections, speciesData, zoneActivityData,
  criticalAlerts, recentWildlifeDetections,
  speciesDatabase,
} from '../data/mockData'
import type { SpeciesRecord } from '../data/mockData'
import { useRealtimeAlerts } from '../hooks/useRealtimeAlerts'
import RealtimeAlertTicker from '../components/RealtimeAlertTicker'
import AlertToastContainer from '../components/AlertToast'

// ── Color helpers ──────────────────────────────────────────────────────────

function conservationColor(status: SpeciesRecord['conservationStatus']) {
  switch (status) {
    case 'Least Concern': return { bg: 'rgba(16,185,129,0.1)', color: '#34D399', border: 'rgba(16,185,129,0.25)' }
    case 'Near Threatened': return { bg: 'rgba(0,212,255,0.08)', color: '#67E8F9', border: 'rgba(0,212,255,0.2)' }
    case 'Vulnerable': return { bg: 'rgba(245,158,11,0.1)', color: '#FCD34D', border: 'rgba(245,158,11,0.25)' }
    case 'Endangered': return { bg: 'rgba(249,115,22,0.1)', color: '#FB923C', border: 'rgba(249,115,22,0.25)' }
    case 'Critically Endangered': return { bg: 'rgba(244,63,94,0.1)', color: '#FB7185', border: 'rgba(244,63,94,0.25)' }
  }
}

function dangerColor(level: SpeciesRecord['dangerLevel']) {
  switch (level) {
    case 'Safe': return '#34D399'
    case 'Caution': return '#FCD34D'
    case 'Dangerous': return '#FB923C'
    case 'Critical': return '#FB7185'
  }
}

function categoryColor(cat: string) {
  return cat === 'animal' ? '#F59E0B' : cat === 'bird' ? '#00D4FF' : '#10B981'
}

// ── Chart tooltip style ────────────────────────────────────────────────────

const TT_STYLE = {
  background: '#111827',
  border: '1px solid #1E2A3A',
  borderRadius: '8px',
  color: '#CBD5E1',
  fontSize: '11px',
  fontFamily: "'JetBrains Mono', monospace",
  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
}

const TT_SPARK = {
  background: '#111827', border: '1px solid #1E2A3A', borderRadius: '6px',
  color: '#94A3B8', fontSize: '10px', fontFamily: "'JetBrains Mono', monospace",
}

// ── Species Quick Drawer ───────────────────────────────────────────────────

function SpeciesQuickDrawer({ speciesId, onClose }: { speciesId: string; onClose: () => void }) {
  const sp = speciesDatabase.find(s => s.id === speciesId)
  if (!sp) return null
  const cons = conservationColor(sp.conservationStatus)
  const dColor = dangerColor(sp.dangerLevel)
  const catColor = categoryColor(sp.category)
  const chartData = sp.weeklyTrend.map((v, i) => ({ i, v }))
  const isDangerous = sp.dangerLevel === 'Critical' || sp.dangerLevel === 'Dangerous'
  const recentForThis = recentWildlifeDetections.filter(d => d.speciesId === sp.id)

  return (
    <div
      className="fixed inset-y-0 right-0 z-50 flex flex-col forest-scrollbar"
      style={{
        width: 'min(480px, 100vw)',
        background: '#0D1119',
        borderLeft: '1px solid #1A2436',
        boxShadow: '-20px 0 60px rgba(0,0,0,0.65)',
        overflowY: 'auto',
      }}
    >
      {/* Sticky header */}
      <div
        className="flex items-center justify-between px-5 py-4 sticky top-0 z-10"
        style={{ background: '#0D1119', borderBottom: '1px solid #1A2436' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
            style={{ background: `${sp.colorTag}12`, border: `1px solid ${sp.colorTag}25` }}
          >
            {sp.emoji}
          </div>
          <div>
            <div className="font-bold text-sm" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>{sp.name}</div>
            <div className="mono italic" style={{ color: '#475569', fontSize: '10px' }}>{sp.scientificName}</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg"
          style={{ color: '#475569', background: '#111827', border: '1px solid #1A2436' }}
        >
          <X size={13} />
        </button>
      </div>

      <div className="px-5 py-4 space-y-4">

        {/* Status badges */}
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-0.5 rounded text-xs font-semibold capitalize" style={{ background: `${catColor}12`, color: catColor, border: `1px solid ${catColor}28` }}>
            {sp.category}
          </span>
          <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: cons.bg, color: cons.color, border: `1px solid ${cons.border}` }}>
            {sp.conservationStatus}
          </span>
          <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: `${dColor}18`, color: dColor, border: `1px solid ${dColor}30` }}>
            ⚠ {sp.dangerLevel}
          </span>
          <span className="px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1" style={{ background: '#111827', color: '#64748B', border: '1px solid #1A2436' }}>
            <Clock size={10} /> {sp.activeHours}
          </span>
        </div>

        {/* Description */}
        <div className="rounded-xl p-3.5" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Info size={11} style={{ color: '#00D4FF' }} />
            <span className="text-xs font-semibold" style={{ color: '#00D4FF', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Species Profile</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{sp.description}</p>
        </div>

        {/* Quick facts grid */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { icon: Leaf, label: 'Family', val: sp.family },
            { icon: MapPin, label: 'Primary Zone', val: sp.primaryZone },
            { icon: Eye, label: 'Avg Size', val: sp.avgSize },
            { icon: Activity, label: 'Weight', val: sp.weight },
            { icon: Zap, label: 'Diet Type', val: sp.diet.split(' — ')[0] },
            { icon: Shield, label: 'AI Confidence', val: `${sp.aiConfidenceAvg}%` },
          ].map(f => (
            <div key={f.label} className="rounded-lg p-2.5" style={{ background: '#111827', border: '1px solid #1A2436' }}>
              <div className="flex items-center gap-1 mb-1">
                <f.icon size={10} style={{ color: '#475569' }} />
                <span className="text-xs" style={{ color: '#475569' }}>{f.label}</span>
              </div>
              <div className="text-xs font-semibold" style={{ color: '#CBD5E1', letterSpacing: '-0.01em' }}>{f.val}</div>
            </div>
          ))}
        </div>

        {/* Diet detail */}
        <div className="rounded-lg p-3" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="text-xs font-semibold mb-1" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Diet</div>
          <div className="text-sm" style={{ color: '#94A3B8' }}>{sp.diet}</div>
        </div>

        {/* Habitat tags */}
        <div>
          <div className="text-xs font-semibold mb-2" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Habitat</div>
          <div className="flex flex-wrap gap-1.5">
            {sp.habitat.map(h => (
              <span
                key={h}
                className="px-2.5 py-1 rounded-full text-xs font-medium"
                style={{ background: 'rgba(0,212,255,0.06)', color: '#67E8F9', border: '1px solid rgba(0,212,255,0.15)' }}
              >
                {h}
              </span>
            ))}
          </div>
        </div>

        {/* 7-day trend */}
        <div className="rounded-xl p-3.5" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-semibold" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Detection Activity</div>
            <div className="flex items-center gap-1">
              <TrendingUp size={10} style={{ color: '#10B981' }} />
              <span className="text-xs font-semibold" style={{ color: '#10B981' }}>7-day trend</span>
            </div>
          </div>
          <div className="flex items-end gap-4">
            <div>
              <div className="text-2xl font-bold" style={{ color: sp.colorTag, letterSpacing: '-0.04em' }}>{sp.detectionCount}</div>
              <div className="text-xs" style={{ color: '#475569' }}>Total detections</div>
            </div>
            <div className="flex-1" style={{ minWidth: 0 }}>
              <ResponsiveContainer width="100%" height={50}>
                <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                  <Line type="monotone" dataKey="v" stroke={sp.colorTag} strokeWidth={2} dot={false} />
                  <Tooltip contentStyle={TT_SPARK} formatter={(v: number) => [v, 'detections']} labelFormatter={() => ''} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2 pt-2" style={{ borderTop: '1px solid #1A2436' }}>
            <Camera size={10} style={{ color: '#475569' }} />
            <span className="text-xs" style={{ color: '#475569' }}>Last seen:</span>
            <span className="mono" style={{ color: '#94A3B8' }}>{sp.lastSeen}</span>
          </div>
        </div>

        {/* Behaviour notes */}
        <div className="rounded-xl p-3.5" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="text-xs font-semibold mb-2" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Behaviour Notes</div>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{sp.behaviourNotes}</p>
        </div>

        {/* Ranger advisory */}
        <div
          className="rounded-xl p-3.5"
          style={{
            background: isDangerous ? 'rgba(244,63,94,0.06)' : 'rgba(245,158,11,0.05)',
            border: `1px solid ${isDangerous ? 'rgba(244,63,94,0.2)' : 'rgba(245,158,11,0.18)'}`,
          }}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle size={11} style={{ color: isDangerous ? '#FB7185' : '#FCD34D' }} />
            <span className="text-xs font-semibold" style={{ color: isDangerous ? '#FB7185' : '#FCD34D', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Ranger Advisory
            </span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{sp.rangerAdvice}</p>
        </div>

        {/* Recent detections for this species */}
        {recentForThis.length > 0 && (
          <div>
            <div className="text-xs font-semibold mb-2" style={{ color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent Detections</div>
            <div className="space-y-1.5">
              {recentForThis.map(det => (
                <div
                  key={det.id}
                  className="flex items-center gap-3 rounded-lg p-2.5"
                  style={{ background: '#111827', border: '1px solid #1A2436' }}
                >
                  <div
                    className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
                    style={{ background: `${det.color}12`, border: `1px solid ${det.color}25` }}
                  >
                    <Camera size={11} style={{ color: det.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{det.cameraId} · {det.zone}</div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs italic" style={{ color: '#475569' }}>{det.behaviour}</span>
                      {det.count > 1 && <span className="text-xs font-bold" style={{ color: det.color }}>×{det.count}</span>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs font-bold" style={{ color: det.color }}>{det.confidence}%</div>
                    <div className="mono" style={{ color: '#334155', fontSize: '10px' }}>{det.timestamp.split(' ')[1]}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="flex gap-2 pb-2">
          <Link to="/logs" className="flex-1" onClick={onClose}>
            <button className="w-full btn-ghost flex items-center justify-center gap-1.5 py-2.5 text-xs">
              <Eye size={12} /> View Logs
            </button>
          </Link>
          <Link to="/species" className="flex-1" onClick={onClose}>
            <button className="w-full btn-primary flex items-center justify-center gap-1.5 py-2.5 text-xs">
              Full Profile <ExternalLink size={11} />
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}

// ── KPI data ───────────────────────────────────────────────────────────────

const kpiCards = [
  { title: 'Active Cameras', value: '10/12', sub: '2 offline', icon: Camera, color: '#00D4FF', critical: false, trend: null, trendVal: null },
  { title: 'AI Detections', value: '660', sub: '+12% today', icon: Cpu, color: '#00D4FF', critical: false, trend: 'up', trendVal: '+12%' },
  { title: 'Critical Alerts', value: '5', sub: '3 pending action', icon: AlertTriangle, color: '#F43F5E', critical: true, trend: null, trendVal: null },
  { title: 'Human Detections', value: '47', sub: '3 unidentified', icon: User, color: '#F59E0B', critical: false, trend: null, trendVal: null },
  { title: 'Animal Detections', value: '312', sub: '18 species found', icon: Footprints, color: '#10B981', critical: false, trend: 'up', trendVal: '+8%' },
  { title: 'Unknown Species', value: '29', sub: '4.4% of total', icon: HelpCircle, color: '#8B5CF6', critical: false, trend: 'down', trendVal: '-2%' },
]

// ── Main component ─────────────────────────────────────────────────────────

function getFormattedDate() {
  return new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: undefined,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }) + ' IST · Real-time'
}

export default function DashboardPage() {
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(null)
  const liveTimestamp = getFormattedDate()

  // Real-time alert engine
  const { alerts, toasts, totalCount, criticalCount, dismissToast, markAlertSeen } = useRealtimeAlerts()

  // Flash KPI card on new critical alert
  const criticalCardRef = useRef<HTMLDivElement>(null)
  const detectionCardRef = useRef<HTMLDivElement>(null)
  const prevCritical = useRef(criticalCount)

  useEffect(() => {
    if (criticalCount > prevCritical.current) {
      prevCritical.current = criticalCount
      // Re-trigger animation by removing+adding class
      const el = criticalCardRef.current
      if (el) {
        el.classList.remove('kpi-flash')
        void el.offsetWidth // reflow
        el.classList.add('kpi-flash')
      }
    }
  }, [criticalCount])

  useEffect(() => {
    const el = detectionCardRef.current
    if (!el) return
    el.classList.remove('kpi-flash')
    void el.offsetWidth
    el.classList.add('kpi-flash')
  }, [totalCount])

  // Species currently active in today's detections
  const activeSpecies = speciesDatabase
    .filter(s => recentWildlifeDetections.some(d => d.speciesId === s.id))
    .slice(0, 8)

  // Is there a new critical alert in the live feed?
  const hasNewCritical = alerts.some(a => a.isNew && a.severity === 'critical')

  return (
    <div className="p-5 lg:p-6 space-y-5 animate-fade-in relative">

      {/* Real-time toast notifications */}
      <AlertToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Species drawer */}
      {selectedSpeciesId && (
        <>
          <div
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
            onClick={() => setSelectedSpeciesId(null)}
          />
          <SpeciesQuickDrawer
            speciesId={selectedSpeciesId}
            onClose={() => setSelectedSpeciesId(null)}
          />
        </>
      )}

      {/* ── CRITICAL ALERT BANNER (flashes when new critical detected) ── */}
      {hasNewCritical && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl animate-pulse"
          style={{
            background: 'rgba(244,63,94,0.1)',
            border: '1px solid rgba(244,63,94,0.4)',
            boxShadow: '0 0 24px rgba(244,63,94,0.15)',
          }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.35)' }}
          >
            <AlertOctagon size={16} style={{ color: '#FB7185' }} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-sm font-bold" style={{ color: '#FB7185' }}>
              🚨 CRITICAL ALERT ACTIVE
            </span>
            <span className="text-xs ml-2" style={{ color: '#F43F5E' }}>
              — Identity mismatch detected. Ranger response required.
            </span>
          </div>
          <Link to="/alerts">
            <button
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{ background: 'rgba(244,63,94,0.15)', color: '#FB7185', border: '1px solid rgba(244,63,94,0.35)' }}
            >
              Respond <ArrowUpRight size={11} />
            </button>
          </Link>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Operations Overview</h1>
          <p className="page-subtitle">{liveTimestamp}</p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.18)', color: '#34D399' }}
          >
            <Activity size={11} className="blink-dot" />
            Live Monitoring
          </div>
          <Link to="/live">
            <button className="btn-primary flex items-center gap-1.5 text-xs">
              <Camera size={12} />
              View Feeds
            </button>
          </Link>
        </div>
      </div>

      {/* ── KPI Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon
          const isDetections = card.title === 'AI Detections'
          const isCritical = card.title === 'Critical Alerts'
          const liveValue = isDetections ? totalCount.toLocaleString() : isCritical ? String(criticalCount) : card.value
          const liveSub = isDetections ? `+${totalCount - 660} since start` : isCritical ? `${Math.max(0, criticalCount - 5)} new this session` : card.sub
          return (
            <div
              key={card.title}
              ref={isCritical ? criticalCardRef : isDetections ? detectionCardRef : undefined}
              className={card.critical ? 'stat-card stat-card-critical' : 'stat-card'}
              style={{ position: 'relative', overflow: 'hidden' }}
            >
              {/* Live pulse indicator for critical card */}
              {isCritical && criticalCount > 5 && (
                <span
                  className="absolute top-2 right-2 w-2 h-2 rounded-full blink-dot"
                  style={{ background: '#F43F5E', boxShadow: '0 0 6px rgba(244,63,94,0.6)' }}
                />
              )}
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${card.color}14`, border: `1px solid ${card.color}28` }}
                >
                  <Icon size={14} style={{ color: card.color }} />
                </div>
                {card.trend === 'up' && (
                  <div className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: '#10B981' }}>
                    <TrendingUp size={11} />{card.trendVal}
                  </div>
                )}
                {card.trend === 'down' && (
                  <div className="flex items-center gap-0.5 text-xs font-semibold" style={{ color: '#F43F5E' }}>
                    <TrendingDown size={11} />{card.trendVal}
                  </div>
                )}
              </div>
              <div className="metric-value mb-1" style={{ color: card.critical ? '#FB7185' : '#E2E8F0', fontSize: '24px', transition: 'color 0.3s' }}>
                {liveValue}
              </div>
              <div className="text-xs font-medium mb-0.5" style={{ color: '#94A3B8', letterSpacing: '-0.01em' }}>{card.title}</div>
              <div className="text-xs" style={{ color: '#475569' }}>{liveSub}</div>
            </div>
          )
        })}
      </div>

      {/* ── Wildlife Intelligence Strip ── */}
      <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="chart-title">Today's Detected Species</div>
            <div className="chart-subtitle">Click any species for identification details, behaviour notes & ranger advisories</div>
          </div>
          <Link to="/species">
            <button className="btn-ghost flex items-center gap-1.5 text-xs">
              Species Intel <ExternalLink size={11} />
            </button>
          </Link>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          {activeSpecies.map(sp => {
            const cons = conservationColor(sp.conservationStatus)
            const catColor = categoryColor(sp.category)
            const det = recentWildlifeDetections.find(d => d.speciesId === sp.id)
            return (
              <button
                key={sp.id}
                onClick={() => setSelectedSpeciesId(sp.id)}
                className="flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-xl transition-all group text-left"
                style={{
                  minWidth: '100px',
                  background: `${sp.colorTag}08`,
                  border: `1px solid ${sp.colorTag}20`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform"
                  style={{ background: `${sp.colorTag}14` }}
                >
                  {sp.emoji}
                </div>
                <div className="text-center w-full">
                  <div className="text-xs font-semibold leading-tight mb-1" style={{ color: '#CBD5E1' }}>{sp.name}</div>
                  <span
                    className="px-1.5 py-0.5 rounded text-xs font-semibold capitalize"
                    style={{ background: `${catColor}12`, color: catColor, border: `1px solid ${catColor}22`, fontSize: '9px' }}
                  >
                    {sp.category}
                  </span>
                </div>
                <div className="flex items-center justify-between w-full">
                  <span
                    className="rounded text-xs font-semibold"
                    style={{ background: cons.bg, color: cons.color, border: `1px solid ${cons.border}`, fontSize: '9px', padding: '1px 5px' }}
                  >
                    {sp.conservationStatus === 'Least Concern' ? 'LC' : sp.conservationStatus === 'Near Threatened' ? 'NT' : sp.conservationStatus === 'Vulnerable' ? 'VU' : sp.conservationStatus === 'Endangered' ? 'EN' : 'CR'}
                  </span>
                  {det && (
                    <span className="mono" style={{ color: sp.colorTag, fontSize: '10px', fontWeight: 700 }}>
                      {det.confidence}%
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Hourly Detections */}
        <div className="lg:col-span-2 chart-container">
          <div className="chart-header">
            <div>
              <div className="chart-title">Hourly Detection Activity</div>
              <div className="chart-subtitle">Today's AI detection timeline across all zones</div>
            </div>
            <div className="flex items-center gap-4 text-xs" style={{ color: '#475569' }}>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: '#00D4FF' }} />Detections
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: '#F43F5E' }} />Critical
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={hourlyDetections} margin={{ top: 8, right: 4, bottom: 0, left: -22 }}>
              <defs>
                <linearGradient id="dGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D4FF" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#00D4FF" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A2436" />
              <XAxis dataKey="hour" tick={{ fill: '#334155', fontSize: 10, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#334155', fontSize: 10, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT_STYLE} />
              <Area type="monotone" dataKey="detections" stroke="#00D4FF" strokeWidth={1.5} fill="url(#dGrad)" name="Detections" />
              <Area type="monotone" dataKey="critical" stroke="#F43F5E" strokeWidth={1.5} fill="url(#cGrad)" name="Critical" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Detection Types Donut */}
        <div className="chart-container flex flex-col">
          <div className="chart-header">
            <div>
              <div className="chart-title">Detection Breakdown</div>
              <div className="chart-subtitle">Today · 660 total</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={speciesData} cx="50%" cy="50%" innerRadius={38} outerRadius={62} paddingAngle={2} dataKey="value" strokeWidth={0}>
                {speciesData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={TT_STYLE} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-auto">
            {speciesData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-xs" style={{ color: '#64748B' }}>{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-14 confidence-bar rounded-full overflow-hidden">
                    <div className="confidence-fill" style={{ width: `${(item.value / 660) * 100}%`, background: item.color, opacity: 0.7 }} />
                  </div>
                  <span className="mono font-semibold w-8 text-right" style={{ color: '#94A3B8' }}>{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Zone Activity + Wildlife Feed ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Zone Activity bar chart */}
        <div className="lg:col-span-3 chart-container">
          <div className="chart-header">
            <div>
              <div className="chart-title">Zone Activity Distribution</div>
              <div className="chart-subtitle">Species detections by forest zone today</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={zoneActivityData} margin={{ top: 5, right: 4, bottom: 0, left: -22 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A2436" />
              <XAxis dataKey="zone" tick={{ fill: '#334155', fontSize: 9, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#334155', fontSize: 10, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT_STYLE} />
              <Legend wrapperStyle={{ fontSize: '10px', color: '#475569', paddingTop: '8px' }} />
              <Bar dataKey="humans" stackId="a" fill="#F43F5E" name="Humans" />
              <Bar dataKey="animals" stackId="a" fill="#F59E0B" name="Animals" />
              <Bar dataKey="birds" stackId="a" fill="#00D4FF" name="Birds" />
              <Bar dataKey="reptiles" stackId="a" fill="#10B981" name="Reptiles" />
              <Bar dataKey="unknown" stackId="a" fill="#8B5CF6" name="Unknown" />
              <Bar dataKey="weapons" stackId="a" fill="#DC2626" name="Weapons" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Live Wildlife Detection Feed */}
        <div className="lg:col-span-2 chart-container flex flex-col">
          <div className="chart-header flex-shrink-0">
            <div>
              <div className="chart-title">Live Wildlife Detections</div>
              <div className="chart-subtitle">Tap any entry for species profile</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="status-dot online" />
              <Link to="/species" className="text-xs font-medium flex items-center gap-1" style={{ color: '#00D4FF' }}>
                All Species <ChevronRight size={11} />
              </Link>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1.5 forest-scrollbar" style={{ maxHeight: '238px' }}>
            {recentWildlifeDetections.map((det) => (
              <button
                key={det.id}
                onClick={() => setSelectedSpeciesId(det.speciesId)}
                className="w-full text-left flex items-center gap-2.5 p-2.5 rounded-lg transition-all group"
                style={{ background: `${det.color}07`, border: `1px solid ${det.color}18` }}
              >
                {/* Emoji icon */}
                <span className="text-lg flex-shrink-0 leading-none">{det.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                    <span className="text-xs font-semibold" style={{ color: '#CBD5E1' }}>{det.speciesName}</span>
                    {det.count > 1 && (
                      <span className="text-xs font-bold" style={{ color: det.color }}>×{det.count}</span>
                    )}
                    <span
                      className="px-1.5 py-0.5 rounded capitalize"
                      style={{ background: `${det.color}12`, color: det.color, border: `1px solid ${det.color}22`, fontSize: '9px', fontWeight: 600 }}
                    >
                      {det.category}
                    </span>
                    {det.mode === 'night' && (
                      <span className="badge-night" style={{ fontSize: '9px', padding: '1px 5px' }}>Night</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="mono" style={{ color: '#334155', fontSize: '10px' }}>{det.cameraId}</span>
                    <span style={{ color: '#1E293B' }}>·</span>
                    <span className="text-xs" style={{ color: '#475569' }}>{det.zone}</span>
                    <span style={{ color: '#1E293B' }}>·</span>
                    <span className="text-xs italic" style={{ color: '#475569' }}>{det.behaviour}</span>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right">
                  <div className="text-xs font-bold" style={{ color: det.color }}>{det.confidence}%</div>
                  <div className="mono" style={{ color: '#334155', fontSize: '10px' }}>{det.timestamp.split(' ')[1]}</div>
                </div>
                <ChevronRight size={11} className="opacity-0 group-hover:opacity-60 transition-opacity flex-shrink-0" style={{ color: det.color }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Real-time AI Detection Feed ── */}
      <RealtimeAlertTicker alerts={alerts} onSeen={markAlertSeen} />

      {/* ── Active Critical Alerts ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="chart-title">Active Critical Alerts</div>
            <span
              className="px-2 py-0.5 rounded-full mono font-bold"
              style={{
                background: 'rgba(244,63,94,0.12)',
                color: '#FB7185',
                border: '1px solid rgba(244,63,94,0.25)',
                fontSize: '10px',
              }}
            >
              {criticalCount}
            </span>
            <span className="w-2 h-2 rounded-full blink-dot" style={{ background: '#F43F5E', boxShadow: '0 0 6px rgba(244,63,94,0.5)' }} />
          </div>
          <Link to="/alerts" className="flex items-center gap-1 text-xs font-medium" style={{ color: '#00D4FF' }}>
            View All <ChevronRight size={12} />
          </Link>
        </div>
        <div className="space-y-2">
          {criticalAlerts.slice(0, 3).map((alert) => (
            <div key={alert.id} className="critical-alert-card p-3.5 flex items-center gap-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{
                  background: alert.severity === 'critical' ? 'rgba(244,63,94,0.12)' : 'rgba(245,158,11,0.1)',
                  border: `1px solid ${alert.severity === 'critical' ? 'rgba(244,63,94,0.25)' : 'rgba(245,158,11,0.22)'}`,
                }}
              >
                <AlertOctagon size={15} style={{ color: alert.severity === 'critical' ? '#FB7185' : '#FCD34D' }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`alert-severity-${alert.severity}`}>{alert.severity}</span>
                  <span className="text-xs font-semibold truncate" style={{ color: '#CBD5E1', letterSpacing: '-0.01em' }}>
                    {alert.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 mono" style={{ color: '#334155' }}>
                  <span>{alert.cameraId}</span>
                  <span style={{ color: '#1E293B' }}>·</span>
                  <span>{alert.zone}</span>
                  <span style={{ color: '#1E293B' }}>·</span>
                  <span>{alert.timestamp.split(' ')[1]}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs px-2 py-1 rounded capitalize" style={{ background: '#111827', color: '#475569', border: '1px solid #1A2436' }}>
                  {alert.status}
                </span>
                <Link to={`/incident/${alert.id}`}>
                  <button className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg font-medium" style={{ background: 'rgba(0,212,255,0.1)', color: '#00D4FF', border: '1px solid rgba(0,212,255,0.2)' }}>
                    View <ArrowUpRight size={11} />
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
