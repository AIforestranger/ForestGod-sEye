import { useState } from 'react'
import {
  Camera, Globe, Cpu, Bell, Database, Users, Mail,
  MessageSquare, Webhook, Smartphone, ToggleLeft, ToggleRight,
  RefreshCw, CheckCircle, ChevronRight, Shield, Zap, AlertTriangle, X,
} from 'lucide-react'
import { cameras } from '../data/mockData'

type TabId = 'cameras' | 'zones' | 'ai-config' | 'alerts' | 'identity-db' | 'users' | 'notifications'

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }> }[] = [
  { id: 'cameras', label: 'Cameras', icon: Camera },
  { id: 'zones', label: 'Zones', icon: Globe },
  { id: 'ai-config', label: 'AI Config', icon: Cpu },
  { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { id: 'identity-db', label: 'Identity DB', icon: Database },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]

const USERS_LIST = [
  { name: 'Ranger Kumar', email: 'admin@forest.com', role: 'Admin', lastLogin: '2026-03-28 09:12', active: true },
  { name: 'Dr. Priya Sharma', email: 'monitor@forest.com', role: 'Researcher', lastLogin: '2026-03-28 07:45', active: true },
  { name: 'Ranger Mohan', email: 'mohan@forest-gods-eye.in', role: 'Ranger', lastLogin: '2026-03-27 18:30', active: false },
  { name: 'Ranger Anil Patil', email: 'anil@forest-gods-eye.in', role: 'Ranger', lastLogin: '2026-03-28 03:20', active: true },
  { name: 'Admin System', email: 'admin@forest-gods-eye.in', role: 'Admin', lastLogin: '2026-03-28 06:00', active: true },
  { name: 'Dr. Meera Iyer', email: 'meera@forest-gods-eye.in', role: 'Researcher', lastLogin: '2026-03-26 14:20', active: false },
  { name: 'Guard Raju', email: 'guest@forest.com', role: 'Viewer', lastLogin: '2026-03-28 08:05', active: true },
]

const ROLE_COLORS: Record<string, { bg: string; color: string; border: string }> = {
  Admin: { bg: 'rgba(244,63,94,0.1)', color: '#FB7185', border: 'rgba(244,63,94,0.25)' },
  Ranger: { bg: 'rgba(0,212,255,0.08)', color: '#67E8F9', border: 'rgba(0,212,255,0.22)' },
  Researcher: { bg: 'rgba(139,92,246,0.1)', color: '#A78BFA', border: 'rgba(139,92,246,0.22)' },
  Viewer: { bg: 'rgba(100,116,139,0.1)', color: '#94A3B8', border: 'rgba(100,116,139,0.22)' },
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="flex-shrink-0 transition-colors"
      style={{ color: on ? '#10B981' : '#334155' }}
    >
      {on
        ? <ToggleRight size={26} style={{ color: '#10B981' }} />
        : <ToggleLeft size={26} style={{ color: '#334155' }} />
      }
    </button>
  )
}

function SliderRow({ label, value, onChange, min = 0, max = 100, color = '#00D4FF' }: {
  label: string; value: number; onChange: (v: number) => void;
  min?: number; max?: number; color?: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{label}</span>
          <span className="mono font-bold" style={{ color, fontSize: '12px' }}>{value}%</span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            width: '100%',
            appearance: 'none' as const,
            height: '4px',
            borderRadius: '2px',
            background: `linear-gradient(to right, ${color} 0%, ${color} ${value}%, #1E2A3A ${value}%, #1E2A3A 100%)`,
            outline: 'none',
            cursor: 'pointer',
          }}
        />
      </div>
    </div>
  )
}

function SectionHeading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-sm font-semibold" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>{title}</h2>
      <p className="text-xs mt-0.5" style={{ color: '#64748B' }}>{sub}</p>
    </div>
  )
}

// ── TABS CONTENT ─────────────────────────────────────────────────────────────

function CamerasTab() {
  const [cameraStates, setCameraStates] = useState<Record<string, boolean>>(() => {
    return Object.fromEntries(cameras.map((c) => {
      const stored = typeof window !== 'undefined' ? localStorage.getItem(`cameraState_${c.id}`) : null
      return [c.id, stored ? JSON.parse(stored) : c.status !== 'offline']
    }))
  })

  const toggleCamera = (id: string) => {
    setCameraStates((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      localStorage.setItem(`cameraState_${id}`, JSON.stringify(next[id]))
      return next
    })
  }

  return (
    <div>
      <SectionHeading title="Camera Management" sub="Enable or disable cameras, configure sensitivity per camera" />
      <div className="space-y-2">
        {cameras.map((cam) => (
          <div
            key={cam.id}
            className="flex items-center gap-4 px-4 py-3 rounded-xl transition-all"
            style={{ background: '#111827', border: '1px solid #1A2436' }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)' }}
            >
              <Camera size={14} style={{ color: '#00A8CC' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: '#E2E8F0' }}>{cam.name}</span>
                <span className="mono" style={{ color: '#475569', fontSize: '10px' }}>{cam.id}</span>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs" style={{ color: '#64748B' }}>{cam.zone}</span>
                <span className="text-xs" style={{ color: '#334155' }}>·</span>
                <span className="text-xs" style={{ color: '#475569' }}>{cam.mode === 'night' ? 'Night Vision' : 'Day Mode'}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <span
                className="mono px-2 py-0.5 rounded"
                style={{
                  background: cameraStates[cam.id] ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
                  color: cameraStates[cam.id] ? '#34D399' : '#64748B',
                  border: `1px solid ${cameraStates[cam.id] ? 'rgba(16,185,129,0.25)' : 'rgba(100,116,139,0.2)'}`,
                  fontSize: '10px', fontWeight: 700,
                }}
              >
                {cameraStates[cam.id] ? 'ACTIVE' : 'DISABLED'}
              </span>
              <Toggle
                on={cameraStates[cam.id]}
                onChange={() => toggleCamera(cam.id)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ZonesTab() {
  const zones = [
    { name: 'Zone A', cameras: 3, area: '4.2 km²', status: 'active', restricted: false },
    { name: 'Zone B', cameras: 2, area: '5.8 km²', status: 'active', restricted: false },
    { name: 'Core Reserve', cameras: 2, area: '12.1 km²', status: 'active', restricted: true },
    { name: 'River Edge', cameras: 2, area: '3.3 km²', status: 'active', restricted: false },
    { name: 'Hill Sector', cameras: 2, area: '7.6 km²', status: 'active', restricted: false },
    { name: 'South Gate', cameras: 1, area: '1.1 km²', status: 'inactive', restricted: false },
  ]
  return (
    <div>
      <SectionHeading title="Zone Configuration" sub="Define protected zones, restricted areas, and alert boundaries" />
      <div className="space-y-2">
        {zones.map((z) => (
          <div key={z.name} className="flex items-center gap-4 px-4 py-3 rounded-xl"
            style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: z.restricted ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)',
                border: `1px solid ${z.restricted ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.2)'}`,
              }}
            >
              <Globe size={14} style={{ color: z.restricted ? '#F43F5E' : '#10B981' }} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: '#E2E8F0' }}>{z.name}</span>
                {z.restricted && (
                  <span className="mono" style={{
                    background: 'rgba(244,63,94,0.1)', color: '#FB7185',
                    border: '1px solid rgba(244,63,94,0.25)', borderRadius: '4px',
                    padding: '1px 5px', fontSize: '9px', fontWeight: 700,
                  }}>RESTRICTED</span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs" style={{ color: '#64748B' }}>{z.cameras} cameras</span>
                <span style={{ color: '#334155' }}>·</span>
                <span className="text-xs" style={{ color: '#475569' }}>{z.area}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={z.status === 'active' ? 'status-dot online' : 'status-dot offline'} />
              <button
                onClick={() => alert(`Zone configuration for ${z.name} is not yet implemented.
Use the AI Config page for detection thresholds.`)}
                className="btn-ghost text-xs flex items-center gap-1"
              >
                Configure <ChevronRight size={10} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AIConfigTab() {
  const [human, setHuman] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_human') || '85')
    }
    return 85
  })
  const [animal, setAnimal] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_animal') || '75')
    }
    return 75
  })
  const [bird, setBird] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_bird') || '70')
    }
    return 70
  })
  const [reptile, setReptile] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_reptile') || '75')
    }
    return 75
  })
  const [unknown, setUnknown] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_unknown') || '60')
    }
    return 60
  })
  const [weapon, setWeapon] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_weapon') || '80')
    }
    return 80
  })
  const [nightSens, setNightSens] = useState(() => {
    if (typeof window !== 'undefined') {
      return JSON.parse(localStorage.getItem('aiConfig_nightSens') || '72')
    }
    return 72
  })
  const [saveNonCriticalImages, setSaveNonCriticalImages] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('saveNonCriticalImages')
      return value ? JSON.parse(value) : false
    }
    return false
  })

  // Auto-snap settings for non-critical detections per category
  const [autoSnapHuman, setAutoSnapHuman] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('autoSnap_human')
      return value ? JSON.parse(value) : false
    }
    return false
  })
  const [autoSnapAnimal, setAutoSnapAnimal] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('autoSnap_animal')
      return value ? JSON.parse(value) : false
    }
    return false
  })
  const [autoSnapBird, setAutoSnapBird] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('autoSnap_bird')
      return value ? JSON.parse(value) : false
    }
    return false
  })
  const [autoSnapReptile, setAutoSnapReptile] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('autoSnap_reptile')
      return value ? JSON.parse(value) : false
    }
    return false
  })
  const [autoSnapUnknown, setAutoSnapUnknown] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('autoSnap_unknown')
      return value ? JSON.parse(value) : false
    }
    return false
  })
  const [autoSnapWeapon, setAutoSnapWeapon] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('autoSnap_weapon')
      return value ? JSON.parse(value) : false
    }
    return false
  })

  const onSaveNonCriticalChange = (checked: boolean) => {
    setSaveNonCriticalImages(checked)
    localStorage.setItem('saveNonCriticalImages', JSON.stringify(checked))
  }

  const handleSaveConfiguration = () => {
    localStorage.setItem('aiConfig_human', JSON.stringify(human))
    localStorage.setItem('aiConfig_animal', JSON.stringify(animal))
    localStorage.setItem('aiConfig_bird', JSON.stringify(bird))
    localStorage.setItem('aiConfig_reptile', JSON.stringify(reptile))
    localStorage.setItem('aiConfig_unknown', JSON.stringify(unknown))
    localStorage.setItem('aiConfig_weapon', JSON.stringify(weapon))
    localStorage.setItem('aiConfig_nightSens', JSON.stringify(nightSens))
    // Save auto-snap settings
    localStorage.setItem('autoSnap_human', JSON.stringify(autoSnapHuman))
    localStorage.setItem('autoSnap_animal', JSON.stringify(autoSnapAnimal))
    localStorage.setItem('autoSnap_bird', JSON.stringify(autoSnapBird))
    localStorage.setItem('autoSnap_reptile', JSON.stringify(autoSnapReptile))
    localStorage.setItem('autoSnap_unknown', JSON.stringify(autoSnapUnknown))
    localStorage.setItem('autoSnap_weapon', JSON.stringify(autoSnapWeapon))
    alert('AI Configuration saved successfully!')
  }

  return (
    <div className="space-y-6">
      <div>
        <SectionHeading title="AI Model Configuration" sub="Adjust detection confidence thresholds per species category" />
        <div
          className="flex items-center justify-between px-4 py-3 rounded-xl mb-4"
          style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)' }}
        >
          <div className="flex items-center gap-2">
            <Zap size={13} style={{ color: '#00D4FF' }} />
            <span className="text-xs font-medium" style={{ color: '#00D4FF' }}>AI Engine</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs" style={{ color: '#64748B' }}>Model Version</span>
            <span className="mono font-bold" style={{ color: '#00D4FF' }}>ForestAI-v2.4.1</span>
            <span className="status-dot online" />
          </div>
        </div>

        <div
          className="flex items-center justify-between px-4 py-3 rounded-xl mb-4"
          style={{ background: 'rgba(100,116,139,0.08)', border: '1px solid rgba(100,116,139,0.2)' }}
        >
          <div>
            <div className="text-xs font-medium" style={{ color: '#E2E8F0' }}>Store non-critical AI captures</div>
            <div className="text-[10px]" style={{ color: '#94A3B8' }}>When off, only critical alert images are retained.</div>
          </div>
          <Toggle on={saveNonCriticalImages} onChange={() => onSaveNonCriticalChange(!saveNonCriticalImages)} />
        </div>

        {saveNonCriticalImages && (
          <div className="p-4 rounded-xl mb-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
            <div className="text-xs font-medium mb-3" style={{ color: '#E2E8F0' }}>Non-Critical Auto-Snap Settings</div>
            <div className="text-[10px] mb-4" style={{ color: '#94A3B8' }}>Select species categories for automatic image capture on non-critical detections</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#CBD5E1' }}>Human</span>
                <Toggle on={autoSnapHuman} onChange={() => setAutoSnapHuman(!autoSnapHuman)} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#CBD5E1' }}>Animal</span>
                <Toggle on={autoSnapAnimal} onChange={() => setAutoSnapAnimal(!autoSnapAnimal)} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#CBD5E1' }}>Bird</span>
                <Toggle on={autoSnapBird} onChange={() => setAutoSnapBird(!autoSnapBird)} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#CBD5E1' }}>Reptile</span>
                <Toggle on={autoSnapReptile} onChange={() => setAutoSnapReptile(!autoSnapReptile)} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#CBD5E1' }}>Unknown</span>
                <Toggle on={autoSnapUnknown} onChange={() => setAutoSnapUnknown(!autoSnapUnknown)} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: '#CBD5E1' }}>Weapon</span>
                <Toggle on={autoSnapWeapon} onChange={() => setAutoSnapWeapon(!autoSnapWeapon)} />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-5 p-4 rounded-xl" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <SliderRow label="Human Detection Threshold" value={human} onChange={setHuman} color="#F43F5E" />
          <SliderRow label="Animal Detection Threshold" value={animal} onChange={setAnimal} color="#F59E0B" />
          <SliderRow label="Bird Detection Threshold" value={bird} onChange={setBird} color="#00D4FF" />
          <SliderRow label="Reptile Detection Threshold" value={reptile} onChange={setReptile} color="#10B981" />
          <SliderRow label="Unknown Species Threshold" value={unknown} onChange={setUnknown} color="#8B5CF6" />
          <SliderRow label="Weapon Detection Threshold" value={weapon} onChange={setWeapon} color="#DC2626" />
        </div>
      </div>

      <div>
        <SectionHeading title="Night Vision Settings" sub="Configure infrared and low-light detection sensitivity" />
        <div className="p-4 rounded-xl" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <SliderRow label="Night Vision Sensitivity" value={nightSens} onChange={setNightSens} color="#8B5CF6" />
          <p className="text-xs mt-3" style={{ color: '#475569' }}>
            Higher sensitivity increases detections in low-light conditions but may increase false positives. Recommended: 65–80%.
          </p>
        </div>
      </div>

      <div className="flex justify-end">
        <button className="btn-primary flex items-center gap-2" onClick={handleSaveConfiguration}>
          <CheckCircle size={12} />Save AI Configuration
        </button>
      </div>
    </div>
  )
}

function AlertsTab() {
  const [cooldown, setCooldown] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('alertConfig_cooldown') || '300'
    }
    return '300'
  })
  const [notifDelay, setNotifDelay] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('alertConfig_notifDelay') || '30'
    }
    return '30'
  })
  const [critThreshold, setCritThreshold] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('alertConfig_critThreshold') || '90'
    }
    return '90'
  })

  const handleSaveAlertSettings = () => {
    localStorage.setItem('alertConfig_cooldown', cooldown)
    localStorage.setItem('alertConfig_notifDelay', notifDelay)
    localStorage.setItem('alertConfig_critThreshold', critThreshold)
    alert('Alert settings saved successfully!')
  }

  return (
    <div className="space-y-5">
      <SectionHeading title="Alert Configuration" sub="Configure thresholds, cooldown periods, and notification timing" />
      <div className="p-4 rounded-xl space-y-4" style={{ background: '#111827', border: '1px solid #1A2436' }}>
        {[
          { label: 'Critical Alert Threshold (%)', value: critThreshold, onChange: setCritThreshold, desc: 'Confidence % required to trigger a critical alert' },
          { label: 'Alert Cooldown Period (seconds)', value: cooldown, onChange: setCooldown, desc: 'Minimum seconds between repeated alerts for same camera' },
          { label: 'Notification Delay (seconds)', value: notifDelay, onChange: setNotifDelay, desc: 'Delay before sending external notifications (SMS/Email)' },
        ].map((field) => (
          <div key={field.label}>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{field.label}</label>
            </div>
            <input
              type="number"
              className="pro-input w-full"
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
            />
            <p className="text-xs mt-1" style={{ color: '#475569' }}>{field.desc}</p>
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <button className="btn-primary flex items-center gap-2" onClick={handleSaveAlertSettings}>
          <CheckCircle size={12} />Save Alert Settings
        </button>
      </div>
    </div>
  )
}

function IdentityDBTab() {
  const [syncing, setSyncing] = useState(false)

  const handleSync = () => {
    setSyncing(true)
    setTimeout(() => setSyncing(false), 2000)
  }

  return (
    <div className="space-y-5">
      <SectionHeading title="Identity Database" sub="Manage the face recognition database and sync status" />

      {/* Sync status card */}
      <div
        className="flex items-center gap-4 px-4 py-4 rounded-xl"
        style={{ background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.28)' }}
        >
          <Database size={18} style={{ color: '#10B981' }} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-sm font-semibold" style={{ color: '#34D399' }}>Connected</span>
            <span className="status-dot online" />
          </div>
          <div className="text-xs" style={{ color: '#64748B' }}>Forest Department Central Database · Last sync: 2026-03-28 06:00:00</div>
        </div>
        <button
          onClick={handleSync}
          className="btn-ghost flex items-center gap-2"
          disabled={syncing}
          style={{ opacity: syncing ? 0.6 : 1 }}
        >
          <RefreshCw size={12} className={syncing ? 'animate-spin' : ''} />
          {syncing ? 'Syncing...' : 'Manual Sync'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total Personnel', value: '4', color: '#10B981' },
          { label: 'Unknown Subjects', value: '3', color: '#F43F5E' },
          { label: 'Last Sync Matches', value: '47', color: '#00D4FF' },
        ].map((s) => (
          <div key={s.label} className="stat-card" style={{ padding: '14px 16px' }}>
            <div className="text-xs mb-1.5" style={{ color: '#64748B' }}>{s.label}</div>
            <div className="metric-value" style={{ fontSize: '24px', color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 px-4 py-3 rounded-xl"
        style={{ background: '#111827', border: '1px solid #1A2436' }}>
        <Shield size={13} style={{ color: '#8B5CF6' }} />
        <span className="text-xs" style={{ color: '#64748B' }}>
          Database encrypted at rest · TLS 1.3 in transit · Biometric data never stored in plain text
        </span>
      </div>
    </div>
  )
}

function UsersTab() {
  const [users, setUsers] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('usersList')
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch {
          // fallback to default list
        }
      }
    }
    return USERS_LIST
  })

  const persistUsers = (nextUsers: any[]) => {
    setUsers(nextUsers)
    localStorage.setItem('usersList', JSON.stringify(nextUsers))
  }

  const toggleUserActive = (email: string) => {
    persistUsers(users.map((user: any) => (user.email === email ? { ...user, active: !user.active } : user)))
  }

  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', username: '', password: '', mobile: '', department: '', role: 'Viewer' })
  const [formError, setFormError] = useState('')

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    const { name, username, password, mobile, department, role } = formData
    if (!name || !username || !password || !mobile || !department) {
      setFormError('Please fill in all fields')
      return
    }

    if (users.some((u: any) => u.email === username)) {
      setFormError('Username / MailID already exists')
      return
    }
    if (mobile && users.some((u: any) => u.mobile === mobile)) {
      setFormError('Mobile number already exists')
      return
    }

    const newUser = {
      name,
      email: username,
      role: role as any,
      lastLogin: '-',
      active: true,
      mobile,
      department,
      password
    }
    persistUsers([...users, newUser])
    setShowAddModal(false)
    setFormData({ name: '', username: '', password: '', mobile: '', department: '', role: 'Viewer' })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <SectionHeading title="User Management" sub="Manage access roles and permissions for all system users" />
        <button className="btn-primary flex items-center gap-1.5 self-start" onClick={() => setShowAddModal(true)}>
          <Users size={12} />Add User
        </button>
      </div>
      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #1A2436' }}>
        {/* Header */}
        <div
          className="grid text-xs font-semibold px-4 py-2.5"
          style={{
            background: '#111827',
            borderBottom: '1px solid #1A2436',
            color: '#475569',
            letterSpacing: '0.04em',
            textTransform: 'uppercase' as const,
            gridTemplateColumns: '1fr 1.2fr 5rem 9rem 4rem',
          }}
        >
          <span>Name</span>
          <span>Username</span>
          <span>Role</span>
          <span>Last Login</span>
          <span>Status</span>
        </div>
        {users.map((user: any, idx: number) => {
          const rc = ROLE_COLORS[user.role] || ROLE_COLORS.Viewer
          return (
            <div
              key={user.email}
              className="data-table-row grid items-center px-4 py-3"
              style={{
                background: idx % 2 === 0 ? '#111827' : 'rgba(22,29,46,0.4)',
                gridTemplateColumns: '1fr 1.2fr 5rem 9rem 4rem',
              }}
            >
              <span className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{user.name}</span>
              <span className="mono" style={{ color: '#64748B', fontSize: '10px' }}>{user.email}</span>
              <span
                className="mono"
                style={{
                  background: rc.bg, color: rc.color, border: `1px solid ${rc.border}`,
                  borderRadius: '5px', padding: '2px 7px', fontSize: '9px',
                  fontWeight: 700, letterSpacing: '0.06em', display: 'inline-block',
                }}
              >
                {user.role.toUpperCase()}
              </span>
              <span className="mono" style={{ color: '#475569', fontSize: '10px' }}>{user.lastLogin}</span>
              <div className="flex items-center justify-end gap-2" style={{ width: '100%', justifySelf: 'end' }}>
                <span className={`status-dot ${user.active ? 'online' : 'offline'}`} />
                <button
                  onClick={() => toggleUserActive(user.email)}
                  className={user.active ? 'btn-danger btn-small' : 'btn-primary btn-small'}
                  style={{ fontSize: '11px', padding: '4px 8px', minWidth: '76px' }}
                >
                  {user.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
          <div className="rounded-2xl w-full max-w-md overflow-hidden relative shadow-2xl" style={{ background: '#0F1523', border: '1px solid #1A2436' }}>
            <div className="flex flex-col">
              {/* Modal Header */}
              <div className="px-5 py-4 flex items-center justify-between" style={{ background: '#111827', borderBottom: '1px solid #1A2436' }}>
                <h3 className="font-semibold text-sm" style={{ color: '#E2E8F0' }}>Add New User</h3>
                <button onClick={() => setShowAddModal(false)} className="transition-colors" style={{ color: '#64748B' }} onMouseOver={e => e.currentTarget.style.color = '#E2E8F0'} onMouseOut={e => e.currentTarget.style.color = '#64748B'}>
                  <X size={16} />
                </button>
              </div>
              
              <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
                {formError && (
                  <div className="p-3 text-xs rounded-lg flex items-center gap-2 mb-2" style={{ background: 'rgba(244,63,94,0.1)', color: '#F43F5E', border: '1px solid rgba(244,63,94,0.2)' }}>
                    <AlertTriangle size={14} />
                    {formError}
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Full Name</label>
                    <input autoFocus required type="text" className="pro-input w-full px-3 py-2 text-sm" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ranger Example" />
                  </div>
                  
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Username</label>
                    <input required type="text" className="pro-input w-full px-3 py-2 text-sm" value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} placeholder="MailID or Batch No." />
                  </div>
                  
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Mobile Number</label>
                    <input required type="tel" className="pro-input w-full px-3 py-2 text-sm" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} placeholder="+91 9999999999" />
                  </div>
                  
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Department</label>
                    <input required type="text" className="pro-input w-full px-3 py-2 text-sm" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} placeholder="Forest Guard" />
                  </div>
                  
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Role</label>
                    <select className="pro-input w-full px-3 py-2 text-sm appearance-none" style={{ backgroundColor: '#111827', backgroundImage: "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center' }} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}>
                      <option>Admin</option>
                      <option>Ranger</option>
                      <option>Researcher</option>
                      <option>Viewer</option>
                    </select>
                  </div>
                  
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Password</label>
                    <input required type="password" className="pro-input w-full px-3 py-2 text-sm" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="••••••••" />
                  </div>
                </div>
                
                <div className="flex justify-end pt-3">
                  <button type="submit" className="btn-primary">
                    Save User
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NotificationsTab() {
  const initialNotificationState = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('notificationStates')
      if (saved) {
        try {
          return JSON.parse(saved)
        } catch {
          // continue to default
        }
      }
    }
    return {
      email_critical: true,
      email_high: true,
      email_digest: false,
      sms_critical: true,
      sms_high: false,
      push_all: true,
      push_critical: true,
      webhook_enabled: false,
    }
  }

  const [states, setStates] = useState(initialNotificationState)

  const toggle = (key: keyof typeof states) => {
    setStates((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      localStorage.setItem('notificationStates', JSON.stringify(next))
      return next
    })
  }

  const sections = [
    {
      title: 'Email Notifications',
      icon: Mail,
      color: '#00D4FF',
      items: [
        { key: 'email_critical' as const, label: 'Critical Alert Emails', desc: 'Immediate email for critical severity events' },
        { key: 'email_high' as const, label: 'High Alert Emails', desc: 'Email notifications for high severity alerts' },
        { key: 'email_digest' as const, label: 'Daily Digest Email', desc: 'Summary of all detections sent at 06:00 daily' },
      ],
    },
    {
      title: 'SMS Notifications',
      icon: MessageSquare,
      color: '#10B981',
      items: [
        { key: 'sms_critical' as const, label: 'Critical SMS', desc: 'Immediate SMS for critical severity events' },
        { key: 'sms_high' as const, label: 'High Alert SMS', desc: 'SMS for high severity events during patrol hours' },
      ],
    },
    {
      title: 'Push Notifications',
      icon: Smartphone,
      color: '#8B5CF6',
      items: [
        { key: 'push_all' as const, label: 'All Detections Push', desc: 'Push notification for every AI detection event' },
        { key: 'push_critical' as const, label: 'Critical-Only Push', desc: 'Push only for critical and high severity events' },
      ],
    },
    {
      title: 'Webhook Integration',
      icon: Webhook,
      color: '#F59E0B',
      items: [
        { key: 'webhook_enabled' as const, label: 'Webhook Enabled', desc: 'POST events to external webhook URL on each detection' },
      ],
    },
  ]

  return (
    <div className="space-y-5">
      <SectionHeading title="Notification Preferences" sub="Configure how and when alerts are delivered to the team" />
      {sections.map((section) => (
        <div key={section.title} className="p-4 rounded-xl" style={{ background: '#111827', border: '1px solid #1A2436' }}>
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: `${section.color}18`, border: `1px solid ${section.color}30` }}
            >
              <section.icon size={12} style={{ color: section.color }} />
            </div>
            <span className="text-xs font-semibold" style={{ color: '#E2E8F0' }}>{section.title}</span>
          </div>
          <div className="space-y-3">
            {section.items.map((item) => (
              <div key={item.key} className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="text-xs font-medium" style={{ color: '#CBD5E1' }}>{item.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: '#475569' }}>{item.desc}</div>
                </div>
                <Toggle on={states[item.key]} onChange={() => toggle(item.key)} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// ── MAIN COMPONENT ───────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('cameras')

  return (
    <div className="p-5 lg:p-6 animate-fade-in">
      {/* Header */}
      <div className="mb-5">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure cameras, AI thresholds, alerts, users, and system preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Tab sidebar */}
        <div
          className="flex-shrink-0 rounded-xl p-2"
          style={{ background: '#111827', border: '1px solid #1A2436', width: '200px', alignSelf: 'flex-start' }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg mb-0.5 text-left transition-all"
                style={{
                  background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
                  color: isActive ? '#00D4FF' : '#64748B',
                  border: isActive ? '1px solid rgba(0,212,255,0.18)' : '1px solid transparent',
                }}
              >
                <tab.icon size={14} style={{ color: isActive ? '#00D4FF' : '#475569', flexShrink: 0 }} />
                <span className="text-xs font-medium">{tab.label}</span>
                {isActive && <ChevronRight size={10} className="ml-auto" style={{ color: 'rgba(0,212,255,0.5)' }} />}
              </button>
            )
          })}
        </div>

        {/* Tab content */}
        <div className="flex-1 min-w-0">
          {activeTab === 'cameras' && <CamerasTab />}
          {activeTab === 'zones' && <ZonesTab />}
          {activeTab === 'ai-config' && <AIConfigTab />}
          {activeTab === 'alerts' && <AlertsTab />}
          {activeTab === 'identity-db' && <IdentityDBTab />}
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'notifications' && <NotificationsTab />}
        </div>
      </div>
    </div>
  )
}

