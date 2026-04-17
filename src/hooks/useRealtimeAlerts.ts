import { useState, useEffect, useRef, useCallback } from 'react'

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low'
export type AlertCategory = 'identity' | 'animal' | 'bird' | 'reptile' | 'unknown' | 'system'

export interface LiveAlert {
  id: string
  severity: AlertSeverity
  category: AlertCategory
  title: string
  detail: string
  camera: string
  zone: string
  confidence: number
  time: string
  isNew: boolean
  emoji?: string
  color: string
}

const ALERT_TEMPLATES: Omit<LiveAlert, 'id' | 'time' | 'isNew'>[] = [
  {
    severity: 'critical',
    category: 'identity',
    title: 'Identity Mismatch Detected',
    detail: 'Unidentified human at perimeter — no match in authorized DB',
    camera: 'CAM-001',
    zone: 'Zone A',
    confidence: 97,
    color: '#F43F5E',
    emoji: '🚨',
  },
  {
    severity: 'critical',
    category: 'identity',
    title: 'Unauthorized Entry — Core Reserve',
    detail: 'Unknown individual breached restricted zone boundary',
    camera: 'CAM-003',
    zone: 'Core Reserve',
    confidence: 94,
    color: '#F43F5E',
    emoji: '🚨',
  },
  {
    severity: 'high',
    category: 'animal',
    title: 'Tiger Proximity Alert',
    detail: 'Bengal Tiger detected within 50m of patrol path',
    camera: 'CAM-008',
    zone: 'Core Reserve',
    confidence: 91,
    color: '#F59E0B',
    emoji: '🐯',
  },
  {
    severity: 'high',
    category: 'animal',
    title: 'Elephant Herd Movement',
    detail: 'Herd of 6 elephants crossing river sector at night',
    camera: 'CAM-002',
    zone: 'River Edge',
    confidence: 96,
    color: '#F59E0B',
    emoji: '🐘',
  },
  {
    severity: 'medium',
    category: 'unknown',
    title: 'Unknown Species Detected',
    detail: 'Unclassified nocturnal animal — AI confidence below threshold',
    camera: 'CAM-011',
    zone: 'River Edge',
    confidence: 64,
    color: '#8B5CF6',
    emoji: '❓',
  },
  {
    severity: 'medium',
    category: 'animal',
    title: 'Leopard Detected — Night Vision',
    detail: 'Solitary leopard moving through hill sector underbrush',
    camera: 'CAM-004',
    zone: 'Hill Sector',
    confidence: 88,
    color: '#F59E0B',
    emoji: '🐆',
  },
  {
    severity: 'low',
    category: 'bird',
    title: 'Rare Bird Sighting',
    detail: 'Indian Peafowl group detected at waterhole',
    camera: 'CAM-009',
    zone: 'Zone B',
    confidence: 93,
    color: '#00D4FF',
    emoji: '🦚',
  },
  {
    severity: 'low',
    category: 'reptile',
    title: 'Crocodile Movement',
    detail: 'Marsh crocodile emerging from river bank — east sector',
    camera: 'CAM-011',
    zone: 'River Edge',
    confidence: 82,
    color: '#10B981',
    emoji: '🐊',
  },
  {
    severity: 'high',
    category: 'identity',
    title: 'Suspicious Vehicle Detected',
    detail: 'Unregistered vehicle near south perimeter after dark',
    camera: 'CAM-005',
    zone: 'South Gate',
    confidence: 89,
    color: '#F43F5E',
    emoji: '🚗',
  },
  {
    severity: 'medium',
    category: 'animal',
    title: 'Wild Boar Pack Activity',
    detail: 'Pack of 4 wild boars near crop buffer zone',
    camera: 'CAM-007',
    zone: 'Zone A',
    confidence: 85,
    color: '#F59E0B',
    emoji: '🐗',
  },
  {
    severity: 'low',
    category: 'bird',
    title: 'Eagle Nesting Behavior',
    detail: 'Crested serpent eagle circling known nesting area',
    camera: 'CAM-010',
    zone: 'Hill Sector',
    confidence: 79,
    color: '#00D4FF',
    emoji: '🦅',
  },
  {
    severity: 'critical',
    category: 'identity',
    title: 'Multiple Intruders Detected',
    detail: '3 unidentified individuals moving in coordinated formation',
    camera: 'CAM-006',
    zone: 'Zone B',
    confidence: 96,
    color: '#F43F5E',
    emoji: '🚨',
  },
  {
    severity: 'low',
    category: 'system',
    title: 'CAM-005 Back Online',
    detail: 'South Gate camera reconnected after network interruption',
    camera: 'CAM-005',
    zone: 'South Gate',
    confidence: 100,
    color: '#10B981',
    emoji: '📡',
  },
  {
    severity: 'critical',
    category: 'weapon',
    title: 'Firearm Detected — Immediate Threat',
    detail: 'Rifle detected in restricted zone — armed individual spotted',
    camera: 'CAM-001',
    zone: 'Zone A',
    confidence: 98,
    color: '#DC2626',
    emoji: '🔫',
  },
  {
    severity: 'high',
    category: 'weapon',
    title: 'Knife Detected — Patrol Alert',
    detail: 'Sharp weapon detected near animal enclosure perimeter',
    camera: 'CAM-003',
    zone: 'Core Reserve',
    confidence: 92,
    color: '#DC2626',
    emoji: '🔪',
  },
  {
    severity: 'critical',
    category: 'weapon',
    title: 'Multiple Weapons Detected',
    detail: 'Group carrying firearms approaching south boundary',
    camera: 'CAM-005',
    zone: 'South Gate',
    confidence: 95,
    color: '#DC2626',
    emoji: '⚠️',
  },
]

function generateId() {
  return `rt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function nowTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
}

// Weighted random: critical/high alerts appear more often to feel dramatic
function pickTemplate(): typeof ALERT_TEMPLATES[0] {
  const weights = ALERT_TEMPLATES.map(t =>
    t.severity === 'critical' ? 5 : t.severity === 'high' ? 3 : 1
  )
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < ALERT_TEMPLATES.length; i++) {
    r -= weights[i]
    if (r <= 0) return ALERT_TEMPLATES[i]
  }
  return ALERT_TEMPLATES[0]
}

const INTERVAL_MS = 4500   // new alert every ~4.5 seconds
const MAX_ALERTS = 20      // keep last 20 in feed

export function useRealtimeAlerts(onAlert?: (alert: LiveAlert) => void) {
  const [alerts, setAlerts] = useState<LiveAlert[]>([])
  const [toasts, setToasts] = useState<LiveAlert[]>([])
  const [totalCount, setTotalCount] = useState(660)
  const [criticalCount, setCriticalCount] = useState(5)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const markAlertSeen = useCallback((id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, isNew: false } : a))
  }, [])

  useEffect(() => {
    // Seed with a couple of initial alerts immediately
    const initial: LiveAlert[] = [0, 1].map(() => {
      const t = pickTemplate()
      return { ...t, id: generateId(), time: nowTime(), isNew: false }
    })
    setAlerts(initial)

    timerRef.current = setInterval(() => {
      const tpl = pickTemplate()
      const alert: LiveAlert = {
        ...tpl,
        id: generateId(),
        time: nowTime(),
        isNew: true,
        confidence: tpl.confidence + Math.floor(Math.random() * 4 - 2),
      }

      setAlerts(prev => [alert, ...prev].slice(0, MAX_ALERTS))
      setTotalCount(prev => prev + 1)
      if (alert.severity === 'critical' || alert.severity === 'high') {
        setCriticalCount(prev => prev + 1)
        setToasts(prev => [alert, ...prev].slice(0, 3))
        // Auto-dismiss toast after 5s
        setTimeout(() => dismissToast(alert.id), 5000)
      }
      // Call onAlert callback if provided
      if (onAlert) onAlert(alert)
    }, INTERVAL_MS)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [dismissToast])

  return { alerts, toasts, totalCount, criticalCount, dismissToast, markAlertSeen }
}
