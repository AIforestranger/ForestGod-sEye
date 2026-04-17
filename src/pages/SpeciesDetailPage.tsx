import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  LineChart, Line, ResponsiveContainer, Tooltip,
} from 'recharts'
import {
  ChevronRight, Shield, Clock, MapPin, Leaf, Zap,
  AlertTriangle, Eye, Camera, ChevronDown, X, Info,
  TrendingUp, Activity,
} from 'lucide-react'
import { speciesDatabase, recentWildlifeDetections } from '../data/mockData'
import type { SpeciesRecord } from '../data/mockData'

type Category = 'all' | 'animal' | 'bird' | 'reptile'

const TT = {
  background: '#111827', border: '1px solid #1E2A3A', borderRadius: '6px',
  color: '#94A3B8', fontSize: '10px', fontFamily: "'JetBrains Mono', monospace",
}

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
    case 'Safe': return { bg: 'rgba(16,185,129,0.1)', color: '#34D399', border: 'rgba(16,185,129,0.25)' }
    case 'Caution': return { bg: 'rgba(245,158,11,0.1)', color: '#FCD34D', border: 'rgba(245,158,11,0.25)' }
    case 'Dangerous': return { bg: 'rgba(249,115,22,0.1)', color: '#FB923C', border: 'rgba(249,115,22,0.25)' }
    case 'Critical': return { bg: 'rgba(244,63,94,0.12)', color: '#FB7185', border: 'rgba(244,63,94,0.3)' }
  }
}

function Pill({ label, style }: { label: string; style: { bg: string; color: string; border: string } }) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
      style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}` }}
    >
      {label}
    </span>
  )
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }))
  return (
    <ResponsiveContainer width="100%" height={36}>
      <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} />
        <Tooltip contentStyle={TT} formatter={(v: number) => [v, 'detections']} labelFormatter={() => ''} />
      </LineChart>
    </ResponsiveContainer>
  )
}

function SpeciesDetailDrawer({ species, onClose }: { species: SpeciesRecord; onClose: () => void }) {
  const cons = conservationColor(species.conservationStatus)
  const danger = dangerColor(species.dangerLevel)
  const categoryColor = species.category === 'animal' ? '#F59E0B' : species.category === 'bird' ? '#00D4FF' : '#10B981'
  const recentForThis = recentWildlifeDetections.filter(d => d.speciesId === species.id)

  return (
    <div
      className="fixed inset-y-0 right-0 z-50 flex flex-col forest-scrollbar"
      style={{ width: 'min(520px, 100vw)', background: '#0D1119', borderLeft: '1px solid #1A2436', boxShadow: '-20px 0 60px rgba(0,0,0,0.6)', overflowY: 'auto' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 flex-shrink-0 sticky top-0 z-10"
        style={{ background: '#0D1119', borderBottom: '1px solid #1A2436' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{species.emoji}</span>
          <div>
            <div className="font-bold text-base" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>{species.name}</div>
            <div className="mono italic" style={{ color: '#475569' }}>{species.scientificName}</div>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg transition-colors" style={{ color: '#475569', background: '#111827', border: '1px solid #1A2436' }}>
          <X size={15} />
        </button>
      </div>

      <div className="px-6 py-5 space-y-5">

        {/* Status Badges */}
        <div className="flex flex-wrap gap-2">
          <Pill label={species.conservationStatus} style={cons} />
          <Pill label={`⚠ ${species.dangerLevel}`} style={danger} />
          <span
            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold capitalize"
            style={{ background: `${categoryColor}12`, color: categoryColor, border: `1px solid ${categoryColor}28` }}
          >
            {species.category}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium" style={{ background: '#111827', color: '#64748B', border: '1px solid #1A2436' }}>
            <Clock size={10} />
            {species.activeHours}
          </span>
        </div>

        {/* Description */}
        <div className="rounded-xl p-4 space-y-2" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="flex items-center gap-1.5 mb-2">
            <Info size={12} style={{ color: '#00D4FF' }} />
            <span className="text-xs font-semibold" style={{ color: '#00D4FF', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Species Profile</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{species.description}</p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Family', value: species.family, icon: Leaf },
            { label: 'Primary Zone', value: species.primaryZone, icon: MapPin },
            { label: 'Avg Size', value: species.avgSize, icon: Eye },
            { label: 'Weight', value: species.weight, icon: Activity },
            { label: 'Diet', value: species.diet.split(' — ')[0], icon: Zap },
            { label: 'AI Confidence Avg', value: `${species.aiConfidenceAvg}%`, icon: Shield },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-lg p-3" style={{ background: '#111827', border: '1px solid #1A2436' }}>
              <div className="flex items-center gap-1.5 mb-1">
                <Icon size={11} style={{ color: '#475569' }} />
                <span className="text-xs" style={{ color: '#475569' }}>{label}</span>
              </div>
              <div className="text-sm font-semibold" style={{ color: '#CBD5E1', letterSpacing: '-0.01em' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Diet Detail */}
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="text-xs font-semibold mb-2" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Diet</div>
          <div className="text-sm" style={{ color: '#94A3B8' }}>{species.diet}</div>
        </div>

        {/* Habitat Tags */}
        <div>
          <div className="text-xs font-semibold mb-2.5" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Habitat</div>
          <div className="flex flex-wrap gap-1.5">
            {species.habitat.map(h => (
              <span key={h} className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: 'rgba(0,212,255,0.06)', color: '#67E8F9', border: '1px solid rgba(0,212,255,0.15)' }}>
                {h}
              </span>
            ))}
          </div>
        </div>

        {/* Detection Stats + Sparkline */}
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs font-semibold" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Detection Activity</div>
            <div className="flex items-center gap-1.5">
              <TrendingUp size={11} style={{ color: '#10B981' }} />
              <span className="text-xs font-semibold" style={{ color: '#10B981' }}>7-day trend</span>
            </div>
          </div>
          <div className="flex items-end gap-4">
            <div>
              <div className="text-3xl font-bold" style={{ color: species.colorTag, letterSpacing: '-0.04em' }}>{species.detectionCount}</div>
              <div className="text-xs" style={{ color: '#475569' }}>Total detections</div>
            </div>
            <div className="flex-1" style={{ minWidth: 0 }}>
              <MiniSparkline data={species.weeklyTrend} color={species.colorTag} />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: '1px solid #1A2436' }}>
            <Camera size={11} style={{ color: '#475569' }} />
            <span className="text-xs" style={{ color: '#475569' }}>Last seen:</span>
            <span className="mono" style={{ color: '#94A3B8' }}>{species.lastSeen}</span>
          </div>
        </div>

        {/* Behaviour Notes */}
        <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="text-xs font-semibold mb-2" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Behaviour Notes</div>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{species.behaviourNotes}</p>
        </div>

        {/* Ranger Advisory */}
        <div
          className="rounded-xl p-4"
          style={{
            background: species.dangerLevel === 'Critical' || species.dangerLevel === 'Dangerous'
              ? 'rgba(244,63,94,0.06)' : 'rgba(245,158,11,0.05)',
            border: `1px solid ${species.dangerLevel === 'Critical' || species.dangerLevel === 'Dangerous' ? 'rgba(244,63,94,0.2)' : 'rgba(245,158,11,0.18)'}`,
          }}
        >
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle size={12} style={{ color: species.dangerLevel === 'Critical' || species.dangerLevel === 'Dangerous' ? '#FB7185' : '#FCD34D' }} />
            <span
              className="text-xs font-semibold"
              style={{
                color: species.dangerLevel === 'Critical' || species.dangerLevel === 'Dangerous' ? '#FB7185' : '#FCD34D',
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}
            >
              Ranger Advisory
            </span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{species.rangerAdvice}</p>
        </div>

        {/* Recent Detection Events for this species */}
        {recentForThis.length > 0 && (
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recent Detections</div>
            <div className="space-y-2">
              {recentForThis.map(det => (
                <div
                  key={det.id}
                  className="flex items-center gap-3 rounded-lg p-3"
                  style={{ background: '#111827', border: '1px solid #1A2436' }}
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${det.color}12`, border: `1px solid ${det.color}25` }}>
                    <Camera size={12} style={{ color: det.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{det.cameraId} · {det.zone}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs" style={{ color: '#475569' }}>{det.behaviour}</span>
                      {det.count > 1 && (
                        <span className="text-xs font-semibold" style={{ color: det.color }}>×{det.count}</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs font-bold" style={{ color: det.color }}>{det.confidence}%</div>
                    <div className="mono text-right" style={{ color: '#334155', fontSize: '10px' }}>
                      {det.timestamp.split(' ')[1]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pb-4">
          <Link to="/logs" className="flex-1">
            <button className="w-full btn-ghost flex items-center justify-center gap-1.5 py-2.5">
              <Eye size={13} />
              View Logs
            </button>
          </Link>
          <Link to="/analytics" className="flex-1">
            <button className="w-full btn-primary flex items-center justify-center gap-1.5 py-2.5">
              <Activity size={13} />
              Analytics
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}

function SpeciesCard({ species, onClick }: { species: SpeciesRecord; onClick: () => void }) {
  const cons = conservationColor(species.conservationStatus)
  const danger = dangerColor(species.dangerLevel)
  const categoryColor = species.category === 'animal' ? '#F59E0B' : species.category === 'bird' ? '#00D4FF' : '#10B981'
  const chartData = species.weeklyTrend.map((v, i) => ({ i, v }))

  return (
    <div
      className="stat-card cursor-pointer group"
      onClick={onClick}
      style={{ padding: '16px', transition: 'all 0.2s' }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl leading-none">{species.emoji}</span>
          <div>
            <div className="text-sm font-bold leading-tight" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>
              {species.name}
            </div>
            <div className="mono italic mt-0.5" style={{ color: '#475569', fontSize: '10px' }}>
              {species.scientificName}
            </div>
          </div>
        </div>
        <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1" style={{ color: '#00D4FF' }} />
      </div>

      {/* Category + conservation */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className="px-2 py-0.5 rounded text-xs font-semibold capitalize" style={{ background: `${categoryColor}12`, color: categoryColor, border: `1px solid ${categoryColor}22` }}>
          {species.category}
        </span>
        <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: cons.bg, color: cons.color, border: `1px solid ${cons.border}` }}>
          {species.conservationStatus}
        </span>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-xl font-bold" style={{ color: species.colorTag, letterSpacing: '-0.04em' }}>
            {species.detectionCount}
          </div>
          <div className="text-xs" style={{ color: '#475569' }}>detections</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold" style={{ color: '#94A3B8' }}>{species.aiConfidenceAvg}%</div>
          <div className="text-xs" style={{ color: '#475569' }}>avg confidence</div>
        </div>
        <div style={{ width: '80px', height: '36px' }}>
          <ResponsiveContainer width="100%" height={36}>
            <LineChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
              <Line type="monotone" dataKey="v" stroke={species.colorTag} strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2.5" style={{ borderTop: '1px solid #1A2436' }}>
        <div className="flex items-center gap-1.5">
          <MapPin size={10} style={{ color: '#475569' }} />
          <span className="text-xs" style={{ color: '#475569' }}>{species.primaryZone}</span>
        </div>
        <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ background: danger.bg, color: danger.color, border: `1px solid ${danger.border}` }}>
          {species.dangerLevel}
        </span>
      </div>
    </div>
  )
}

export default function SpeciesDetailPage() {
  const [activeCategory, setActiveCategory] = useState<Category>('all')
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesRecord | null>(null)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'detections' | 'confidence' | 'name'>('detections')
  const [dangerFilter, setDangerFilter] = useState<string>('All')

  const categories: { id: Category; label: string; color: string; count: number }[] = [
    { id: 'all', label: 'All Species', color: '#00D4FF', count: speciesDatabase.length },
    { id: 'animal', label: 'Animals', color: '#F59E0B', count: speciesDatabase.filter(s => s.category === 'animal').length },
    { id: 'bird', label: 'Birds', color: '#00D4FF', count: speciesDatabase.filter(s => s.category === 'bird').length },
    { id: 'reptile', label: 'Reptiles', color: '#10B981', count: speciesDatabase.filter(s => s.category === 'reptile').length },
  ]

  const filtered = speciesDatabase
    .filter(s => activeCategory === 'all' || s.category === activeCategory)
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.scientificName.toLowerCase().includes(search.toLowerCase()))
    .filter(s => dangerFilter === 'All' || s.dangerLevel === dangerFilter)
    .sort((a, b) => {
      if (sortBy === 'detections') return b.detectionCount - a.detectionCount
      if (sortBy === 'confidence') return b.aiConfidenceAvg - a.aiConfidenceAvg
      return a.name.localeCompare(b.name)
    })

  const totalDetections = speciesDatabase.reduce((s, sp) => s + sp.detectionCount, 0)
  const endangered = speciesDatabase.filter(s => s.conservationStatus === 'Endangered' || s.conservationStatus === 'Critically Endangered').length
  const critical = speciesDatabase.filter(s => s.dangerLevel === 'Critical' || s.dangerLevel === 'Dangerous').length

  return (
    <div className="relative">
      {/* Overlay when drawer open */}
      {selectedSpecies && (
        <div
          className="fixed inset-0 z-40"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
          onClick={() => setSelectedSpecies(null)}
        />
      )}

      {/* Species Drawer */}
      {selectedSpecies && (
        <SpeciesDetailDrawer species={selectedSpecies} onClose={() => setSelectedSpecies(null)} />
      )}

      <div className="p-5 lg:p-6 space-y-5 animate-fade-in">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">Species Intelligence</h1>
            <p className="page-subtitle">AI-identified wildlife profiles · {speciesDatabase.length} species tracked · Updated live</p>
          </div>
          <Link to="/analytics">
            <button className="btn-ghost flex items-center gap-1.5 text-xs">
              <Activity size={12} />
              View Analytics
            </button>
          </Link>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Species Identified', value: speciesDatabase.length, color: '#00D4FF', sub: 'In AI database' },
            { label: 'Total Detections', value: totalDetections, color: '#10B981', sub: 'This week', trend: '+11%' },
            { label: 'Endangered Species', value: endangered, color: '#FB923C', sub: 'Need monitoring' },
            { label: 'High-Risk Species', value: critical, color: '#F43F5E', sub: 'Danger / Critical' },
          ].map(kpi => (
            <div key={kpi.label} className="stat-card">
              <div className="text-2xl font-bold mb-1" style={{ color: kpi.color, letterSpacing: '-0.04em' }}>{kpi.value}</div>
              <div className="text-xs font-medium" style={{ color: '#94A3B8' }}>{kpi.label}</div>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xs" style={{ color: '#475569' }}>{kpi.sub}</span>
                {kpi.trend && <span className="text-xs font-semibold" style={{ color: '#10B981' }}>{kpi.trend}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Category Tabs + Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Category Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={activeCategory === cat.id
                  ? { background: `${cat.color}14`, color: cat.color, border: `1px solid ${cat.color}30` }
                  : { background: '#111827', color: '#64748B', border: '1px solid #1A2436' }
                }
              >
                {cat.label}
                <span className="mono text-xs opacity-70">{cat.count}</span>
              </button>
            ))}
          </div>

          {/* Search + Sort + Danger Filter */}
          <div className="flex items-center gap-2">
            <input
              className="pro-input text-xs"
              placeholder="Search species..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '160px' }}
            />
            <div className="relative">
              <select
                className="pro-input text-xs appearance-none pr-7 cursor-pointer"
                value={dangerFilter}
                onChange={e => setDangerFilter(e.target.value)}
                style={{ paddingRight: '28px' }}
              >
                {['All', 'Safe', 'Caution', 'Dangerous', 'Critical'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
            </div>
            <div className="relative">
              <select
                className="pro-input text-xs appearance-none pr-7 cursor-pointer"
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
                style={{ paddingRight: '28px' }}
              >
                <option value="detections">Sort: Detections</option>
                <option value="confidence">Sort: AI Confidence</option>
                <option value="name">Sort: Name</option>
              </select>
              <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
            </div>
          </div>
        </div>

        {/* Species Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map(species => (
            <SpeciesCard
              key={species.id}
              species={species}
              onClick={() => setSelectedSpecies(species)}
            />
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center">
              <div className="text-3xl mb-3">🔍</div>
              <div className="text-sm font-medium" style={{ color: '#64748B' }}>No species match your filters</div>
              <button className="mt-3 text-xs" style={{ color: '#00D4FF' }} onClick={() => { setSearch(''); setDangerFilter('All') }}>
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Conservation Status Legend */}
        <div className="chart-container">
          <div className="chart-title mb-4">Conservation Status Reference</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {(['Least Concern', 'Near Threatened', 'Vulnerable', 'Endangered', 'Critically Endangered'] as SpeciesRecord['conservationStatus'][]).map(status => {
              const style = conservationColor(status)
              const count = speciesDatabase.filter(s => s.conservationStatus === status).length
              return (
                <div key={status} className="rounded-lg p-3 text-center" style={{ background: style.bg, border: `1px solid ${style.border}` }}>
                  <div className="text-xl font-bold mb-1" style={{ color: style.color }}>{count}</div>
                  <div className="text-xs font-medium leading-tight" style={{ color: style.color }}>{status}</div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}
