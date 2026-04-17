import { Link } from '@tanstack/react-router'
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts'
import {
  X, Info, Leaf, MapPin, Eye, Activity, Zap, Shield,
  AlertTriangle, Camera, Clock, TrendingUp,
} from 'lucide-react'
import type { SpeciesRecord } from '../data/mockData'
import { recentWildlifeDetections } from '../data/mockData'

const TT = {
  background: '#111827', border: '1px solid #1E2A3A', borderRadius: '6px',
  color: '#94A3B8', fontSize: '10px', fontFamily: "'JetBrains Mono', monospace",
}

export function conservationColor(status: SpeciesRecord['conservationStatus']) {
  switch (status) {
    case 'Least Concern': return { bg: 'rgba(16,185,129,0.1)', color: '#34D399', border: 'rgba(16,185,129,0.25)' }
    case 'Near Threatened': return { bg: 'rgba(0,212,255,0.08)', color: '#67E8F9', border: 'rgba(0,212,255,0.2)' }
    case 'Vulnerable': return { bg: 'rgba(245,158,11,0.1)', color: '#FCD34D', border: 'rgba(245,158,11,0.25)' }
    case 'Endangered': return { bg: 'rgba(249,115,22,0.1)', color: '#FB923C', border: 'rgba(249,115,22,0.25)' }
    case 'Critically Endangered': return { bg: 'rgba(244,63,94,0.1)', color: '#FB7185', border: 'rgba(244,63,94,0.25)' }
  }
}

export function dangerColor(level: SpeciesRecord['dangerLevel']) {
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

interface SpeciesDrawerProps {
  species: SpeciesRecord
  onClose: () => void
}

export function SpeciesDrawer({ species, onClose }: SpeciesDrawerProps) {
  const cons = conservationColor(species.conservationStatus)
  const danger = dangerColor(species.dangerLevel)
  const categoryColor = species.category === 'animal' ? '#F59E0B' : species.category === 'bird' ? '#00D4FF' : '#10B981'
  const recentForThis = recentWildlifeDetections.filter(d => d.speciesId === species.id)
  const isDangerous = species.dangerLevel === 'Critical' || species.dangerLevel === 'Dangerous'

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        className="fixed inset-y-0 right-0 z-50 flex flex-col forest-scrollbar"
        style={{
          width: 'min(520px, 100vw)',
          background: '#0D1119',
          borderLeft: '1px solid #1A2436',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.6)',
          overflowY: 'auto',
        }}
      >
        {/* Sticky header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0 sticky top-0 z-10"
          style={{ background: '#0D1119', borderBottom: '1px solid #1A2436' }}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{species.emoji}</span>
            <div>
              <div className="font-bold text-base" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>
                {species.name}
              </div>
              <div className="mono italic" style={{ color: '#475569', fontSize: '11px' }}>
                {species.scientificName}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors"
            style={{ color: '#64748B', background: '#111827', border: '1px solid #1A2436' }}
          >
            <X size={15} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">

          {/* Status badges */}
          <div className="flex flex-wrap gap-2">
            <Pill label={species.conservationStatus} style={cons} />
            <Pill label={`⚠ ${species.dangerLevel}`} style={danger} />
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold capitalize"
              style={{ background: `${categoryColor}12`, color: categoryColor, border: `1px solid ${categoryColor}28` }}
            >
              {species.category}
            </span>
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium"
              style={{ background: '#111827', color: '#64748B', border: '1px solid #1A2436' }}
            >
              <Clock size={10} />
              {species.activeHours}
            </span>
          </div>

          {/* Description */}
          <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Info size={12} style={{ color: '#00D4FF' }} />
              <span className="text-xs font-semibold" style={{ color: '#00D4FF', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Species Profile
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{species.description}</p>
          </div>

          {/* Quick stats */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Family', value: species.family, icon: Leaf },
              { label: 'Primary Zone', value: species.primaryZone, icon: MapPin },
              { label: 'Avg Size', value: species.avgSize, icon: Eye },
              { label: 'Weight', value: species.weight, icon: Activity },
              { label: 'Diet Type', value: species.diet.split(' — ')[0], icon: Zap },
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

          {/* Diet detail */}
          <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div className="text-xs font-semibold mb-1.5" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Diet
            </div>
            <div className="text-sm" style={{ color: '#94A3B8' }}>{species.diet}</div>
          </div>

          {/* Habitat tags */}
          <div>
            <div className="text-xs font-semibold mb-2.5" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Habitat
            </div>
            <div className="flex flex-wrap gap-1.5">
              {species.habitat.map(h => (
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

          {/* Detection activity */}
          <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-semibold" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Detection Activity
              </div>
              <div className="flex items-center gap-1.5">
                <TrendingUp size={11} style={{ color: '#10B981' }} />
                <span className="text-xs font-semibold" style={{ color: '#10B981' }}>7-day trend</span>
              </div>
            </div>
            <div className="flex items-end gap-4">
              <div>
                <div className="text-3xl font-bold" style={{ color: species.colorTag, letterSpacing: '-0.04em' }}>
                  {species.detectionCount}
                </div>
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

          {/* Behaviour notes */}
          <div className="rounded-xl p-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div className="text-xs font-semibold mb-2" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Behaviour Notes
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{species.behaviourNotes}</p>
          </div>

          {/* Ranger advisory */}
          <div
            className="rounded-xl p-4"
            style={{
              background: isDangerous ? 'rgba(244,63,94,0.06)' : 'rgba(245,158,11,0.05)',
              border: `1px solid ${isDangerous ? 'rgba(244,63,94,0.2)' : 'rgba(245,158,11,0.18)'}`,
            }}
          >
            <div className="flex items-center gap-1.5 mb-2">
              <AlertTriangle size={12} style={{ color: isDangerous ? '#FB7185' : '#FCD34D' }} />
              <span
                className="text-xs font-semibold"
                style={{ color: isDangerous ? '#FB7185' : '#FCD34D', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Ranger Advisory
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: '#94A3B8' }}>{species.rangerAdvice}</p>
          </div>

          {/* Recent detection events */}
          {recentForThis.length > 0 && (
            <div>
              <div className="text-xs font-semibold mb-2.5" style={{ color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Recent Detections
              </div>
              <div className="space-y-2">
                {recentForThis.map(det => (
                  <div
                    key={det.id}
                    className="flex items-center gap-3 rounded-lg p-3"
                    style={{ background: '#111827', border: '1px solid #1A2436' }}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${det.color}12`, border: `1px solid ${det.color}25` }}
                    >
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
            <Link to="/logs" className="flex-1" onClick={onClose}>
              <button className="w-full btn-ghost flex items-center justify-center gap-1.5 py-2.5">
                <Eye size={13} />
                View Logs
              </button>
            </Link>
            <Link to="/species" className="flex-1" onClick={onClose}>
              <button className="w-full btn-primary flex items-center justify-center gap-1.5 py-2.5">
                <Activity size={13} />
                Species Intel
              </button>
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
