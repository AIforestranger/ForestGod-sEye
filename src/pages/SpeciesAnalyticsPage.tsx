import { useState } from 'react'
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  TrendingUp, Calendar, Target, Moon, HelpCircle, MapPin,
  Footprints, ChevronDown,
} from 'lucide-react'
import { fetchSpeciesAnalytics } from '../lib/api'
import { useQuery } from '../hooks/useDataFetching'
import { LoadingState, ErrorState, EmptyState } from '../components/DataStates'

const TT = {
  background: '#111827', border: '1px solid #1E2A3A', borderRadius: '8px',
  color: '#CBD5E1', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace",
  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
}

const AXIS_STYLE = { fill: '#475569', fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }

const dayNightData = [
  { name: 'Day', value: 66, color: '#F59E0B' },
  { name: 'Night', value: 34, color: '#8B5CF6' },
]

const KPI_CARDS = [
  { label: 'Total Detections', value: '660', sub: 'Mar 22–28', icon: Target, color: '#00D4FF' },
  { label: 'Most Active Zone', value: 'Zone B', sub: '204 events', icon: MapPin, color: '#10B981' },
  { label: 'Most Common', value: 'Elephant', sub: '89 sightings', icon: Footprints, color: '#F59E0B' },
  { label: 'Night Detections', value: '34%', sub: '224 events', icon: Moon, color: '#8B5CF6' },
  { label: 'Unknown Rate', value: '4.4%', sub: '29 events', icon: HelpCircle, color: '#F43F5E' },
]

const INSIGHTS = [
  {
    emoji: '🐘',
    title: 'Elephant Activity Peak',
    body: 'Elephant detections increased 23% this week, primarily concentrated in Zone B and Core Reserve during dawn and dusk hours (05:00–07:00 and 17:00–19:00).',
  },
  {
    emoji: '⚠️',
    title: 'Human Intrusion Pattern',
    body: '3 unauthorized human detections occurred in restricted areas over 24h. All 3 remain unidentified. Recommend increased ranger patrol in Zone A and Core Reserve.',
  },
  {
    emoji: '🌙',
    title: 'Night Activity Spike',
    body: 'Night-time detections rose 18% vs prior week. Tiger and leopard sightings doubled between 22:00–03:00 in Core Reserve zone — likely peak predator activity window.',
  },
  {
    emoji: '❓',
    title: 'Unknown Species Alert',
    body: '29 unclassified detections this period. Model confidence below 60% for 6 events. Manual taxonomist review recommended to improve training dataset accuracy.',
  },
]

function SectionHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="chart-header">
      <div>
        <div className="chart-title">{title}</div>
        <div className="chart-subtitle">{sub}</div>
      </div>
    </div>
  )
}

export default function SpeciesAnalyticsPage() {
  const [dateRange, setDateRange] = useState('Last 7 Days')
  const { data, isLoading, error, refetch } = useQuery('speciesAnalytics', fetchSpeciesAnalytics)

  if (isLoading) return <LoadingState message="Calculating species analytics..." />
  if (error) return <ErrorState error={error} onRetry={refetch} />
  
  const speciesData = data?.speciesData || []
  const zoneActivityData = data?.zoneActivityData || []
  const weeklyTrend = data?.weeklyTrend || []
  const topSpecies = data?.topSpecies || []
  
  if (speciesData.length === 0) {
    return <EmptyState title="No Analytics Available" description="There is no species data to analyze yet." />
  }

  return (
    <div className="p-5 lg:p-6 space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="page-title">Species Analytics</h1>
          <p className="page-subtitle">Population trends, zone distribution, and detection patterns</p>
        </div>
        <div className="relative flex-shrink-0">
          <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#475569', pointerEvents: 'none' }} />
          <select
            className="pro-input pl-8 pr-8 appearance-none text-xs"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            {['Last 7 Days', 'Last 14 Days', 'Last 30 Days', 'This Month'].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <ChevronDown size={11} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#475569' }} />
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {KPI_CARDS.map((kpi) => (
          <div key={kpi.label} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs" style={{ color: '#64748B' }}>{kpi.label}</span>
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: `${kpi.color}18`, border: `1px solid ${kpi.color}30` }}
              >
                <kpi.icon size={13} style={{ color: kpi.color }} />
              </div>
            </div>
            <div className="metric-value" style={{ fontSize: '22px', color: kpi.color }}>{kpi.value}</div>
            <div className="text-xs mt-1" style={{ color: '#475569' }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart row 1: Zone activity + Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Stacked bar — 2/3 width */}
        <div className="chart-container lg:col-span-2">
          <SectionHeader title="Zone Activity Breakdown" sub="Detections by species type per zone" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={zoneActivityData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1A2436" vertical={false} />
              <XAxis dataKey="zone" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT} cursor={{ fill: 'rgba(0,212,255,0.04)' }} />
              <Legend wrapperStyle={{ fontSize: '10px', color: '#64748B', fontFamily: "'JetBrains Mono', monospace" }} />
              <Bar dataKey="humans" stackId="a" fill="#F43F5E" name="Humans" radius={[0, 0, 0, 0]} />
              <Bar dataKey="animals" stackId="a" fill="#F59E0B" name="Animals" />
              <Bar dataKey="birds" stackId="a" fill="#00D4FF" name="Birds" />
              <Bar dataKey="reptiles" stackId="a" fill="#10B981" name="Reptiles" />
              <Bar dataKey="unknown" stackId="a" fill="#8B5CF6" name="Unknown" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Donut — 1/3 width */}
        <div className="chart-container">
          <SectionHeader title="Species Distribution" sub="Total 660 detections" />
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={speciesData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {speciesData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={TT} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-1">
            {speciesData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-xs" style={{ color: '#94A3B8' }}>{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="confidence-bar" style={{ width: '40px' }}>
                    <div className="confidence-fill" style={{ width: `${(item.value / 660) * 100}%`, background: item.color }} />
                  </div>
                  <span className="mono" style={{ color: '#64748B' }}>{item.value}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart row 2: Area trend full width */}
      <div className="chart-container">
        <div className="chart-header">
          <div>
            <div className="chart-title">7-Day Detection Trend</div>
            <div className="chart-subtitle">Daily detection counts by species category</div>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingUp size={13} style={{ color: '#10B981' }} />
            <span className="text-xs font-medium" style={{ color: '#10B981' }}>+12% vs prior week</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={weeklyTrend} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gAnimal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gBird" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gHuman" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gReptile" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1A2436" vertical={false} />
            <XAxis dataKey="day" tick={AXIS_STYLE} axisLine={false} tickLine={false}
              tickFormatter={(v) => v.split(' ').slice(-2).join(' ')} />
            <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TT} cursor={{ stroke: '#1E2A3A', strokeWidth: 1 }} />
            <Legend wrapperStyle={{ fontSize: '10px', color: '#64748B', fontFamily: "'JetBrains Mono', monospace" }} />
            <Area type="monotone" dataKey="animal" stroke="#F59E0B" fill="url(#gAnimal)" strokeWidth={2} name="Animals" dot={false} />
            <Area type="monotone" dataKey="bird" stroke="#00D4FF" fill="url(#gBird)" strokeWidth={2} name="Birds" dot={false} />
            <Area type="monotone" dataKey="reptile" stroke="#10B981" fill="url(#gReptile)" strokeWidth={2} name="Reptiles" dot={false} />
            <Area type="monotone" dataKey="human" stroke="#F43F5E" fill="url(#gHuman)" strokeWidth={2} name="Humans" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chart row 3: Top species + Day/Night */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Horizontal bar — top 10 */}
        <div className="chart-container">
          <SectionHeader title="Top 10 Species" sub="By detection count this period" />
          <div className="space-y-2 mt-1">
            {topSpecies.map((sp, i) => {
              const pct = (sp.count / topSpecies[0].count) * 100
              const colorMap: Record<string, string> = {
                animal: '#F59E0B', bird: '#00D4FF', reptile: '#10B981',
              }
              const color = colorMap[sp.type] ?? '#8B5CF6'
              return (
                <div key={sp.name} className="flex items-center gap-3">
                  <span className="mono w-4 text-right" style={{ color: '#334155', fontSize: '10px' }}>{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{sp.name}</span>
                      <span className="mono" style={{ color, fontSize: '11px' }}>{sp.count}</span>
                    </div>
                    <div className="confidence-bar">
                      <div className="confidence-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Day vs Night pie */}
        <div className="chart-container">
          <SectionHeader title="Day vs Night Detection Split" sub="Activity distribution by light conditions" />
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie
                  data={dayNightData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {dayNightData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-4">
              {dayNightData.map((d) => (
                <div key={d.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-xs" style={{ color: '#94A3B8' }}>{d.name}</span>
                    </div>
                    <span className="mono font-bold" style={{ color: d.color }}>{d.value}%</span>
                  </div>
                  <div className="confidence-bar">
                    <div className="confidence-fill" style={{ width: `${d.value}%`, background: d.color }} />
                  </div>
                  <div className="text-xs mt-1" style={{ color: '#475569' }}>
                    {Math.round((d.value / 100) * 660)} detections
                  </div>
                </div>
              ))}
              <div className="pt-2" style={{ borderTop: '1px solid #1A2436' }}>
                <div className="text-xs" style={{ color: '#475569' }}>Peak night activity</div>
                <div className="mono font-semibold" style={{ color: '#8B5CF6' }}>22:00 – 03:00</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div
            className="w-5 h-5 rounded flex items-center justify-center text-xs"
            style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.2)' }}
          >
            ✦
          </div>
          <span className="text-sm font-semibold" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>AI Insights</span>
          <span className="mono" style={{ color: '#334155' }}>Generated {new Date().toLocaleDateString()}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {INSIGHTS.map((insight) => (
            <div
              key={insight.title}
              className="stat-card"
              style={{ padding: '16px' }}
            >
              <div className="text-2xl mb-2">{insight.emoji}</div>
              <div className="text-sm font-semibold mb-1.5" style={{ color: '#E2E8F0', letterSpacing: '-0.01em', lineHeight: '1.3' }}>
                {insight.title}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: '#64748B' }}>
                {insight.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
