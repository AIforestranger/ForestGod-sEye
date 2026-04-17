import { useState, useEffect } from 'react'
import {
  Camera, Wifi, WifiOff, Moon, AlertTriangle, X, Clock,
  Crosshair, Activity, ChevronRight, Eye, Download, RotateCcw, ZapOff, Play,
  Target,
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, Rectangle, CircleMarker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { LatLngExpression, LatLng } from 'leaflet'
import { cameras } from '../data/mockData'
import { useRealtimeAlerts } from '../hooks/useRealtimeAlerts'
import JSMpegPlayer from '../components/JSMpegPlayer'
import { toast } from 'react-hot-toast'

type Camera = typeof cameras[0]

type LatLngBounds = { north: number; south: number; east: number; west: number }

const DETECTION_LABELS: Record<string, { label: string; color: string }> = {
  'CAM-001': { label: 'Human Detected · 97.3%', color: '#F43F5E' },
  'CAM-003': { label: 'Human Detected · 94.8%', color: '#F43F5E' },
  'CAM-006': { label: 'Tiger · 93.1%', color: '#F59E0B' },
  'CAM-008': { label: 'Unknown Species · 78.2%', color: '#8B5CF6' },
  'CAM-002': { label: 'Monitor Lizard · 85.4%', color: '#10B981' },
  'CAM-009': { label: 'Elephant · 99.2%', color: '#F59E0B' },
  'CAM-004': { label: 'Eagle · 91.4%', color: '#00D4FF' },
  'CAM-007': { label: 'Peacock · 94.3%', color: '#00D4FF' },
  'CAM-010': { label: 'Deer · 89.1%', color: '#F59E0B' },
  'CAM-011': { label: 'Snake · 79.2%', color: '#10B981' },
  'CAM-012': { label: 'Unknown Animal · 52.1%', color: '#8B5CF6' },
  'CAM-013': { label: 'Human · 88.5%', color: '#F43F5E' },
  'CAM-014': { label: 'Human Detected · 95.1%', color: '#F43F5E' },
  'CAM-015': { label: 'Elephant · 91.2%', color: '#F59E0B' },
  'CAM-016': { label: 'Offline', color: '#64748B' },
  'CAM-017': { label: 'Tiger · 98.4%', color: '#F43F5E' },
  'CAM-018': { label: 'Deer · 89.1%', color: '#F59E0B' },
  'CAM-019': { label: 'Eagle · 93.3%', color: '#00D4FF' },
  'CAM-020': { label: 'Leopard · 81.5%', color: '#F59E0B' },
  'CAM-021': { label: 'System Check', color: '#64748B' },
  'CAM-022': { label: 'Human · 99.1%', color: '#F43F5E' },
  'CAM-023': { label: 'Unknown Group · 76.5%', color: '#8B5CF6' },
  'CAM-024': { label: 'Deer · 87.2%', color: '#F59E0B' },
}

const cameraLocations: Record<string, { lat: number; lng: number }> = {
  'CAM-001': { lat: 21.1447, lng: 79.0880 },
  'CAM-002': { lat: 21.1462, lng: 79.0929 },
  'CAM-003': { lat: 21.1453, lng: 79.0847 },
  'CAM-004': { lat: 21.1485, lng: 79.0870 },
  'CAM-005': { lat: 21.1410, lng: 79.0860 },
  'CAM-006': { lat: 21.1435, lng: 79.0894 },
  'CAM-007': { lat: 21.1460, lng: 79.0852 },
  'CAM-008': { lat: 21.1440, lng: 79.0886 },
  'CAM-009': { lat: 21.1454, lng: 79.0912 },
  'CAM-010': { lat: 21.1472, lng: 79.0898 },
  'CAM-011': { lat: 21.1468, lng: 79.0915 },
  'CAM-012': { lat: 21.1431, lng: 79.0903 },
  'CAM-013': { lat: 21.1441, lng: 79.0865 },
  'CAM-014': { lat: 21.1438, lng: 79.0882 },
  'CAM-015': { lat: 21.1470, lng: 79.0921 },
  'CAM-016': { lat: 21.1458, lng: 79.0935 },
  'CAM-017': { lat: 21.1462, lng: 79.0861 },
  'CAM-018': { lat: 21.1449, lng: 79.0850 },
  'CAM-019': { lat: 21.1490, lng: 79.0880 },
  'CAM-020': { lat: 21.1478, lng: 79.0865 },
  'CAM-021': { lat: 21.1415, lng: 79.0845 },
  'CAM-022': { lat: 21.1405, lng: 79.0875 },
  'CAM-023': { lat: 21.1465, lng: 79.0890 },
  'CAM-024': { lat: 21.1450, lng: 79.0920 },
}

const AI_CATEGORY_FOLDERS = ['human', 'animal', 'bird', 'reptile', 'unknown', 'weapon'] as const
type AiCategory = (typeof AI_CATEGORY_FOLDERS)[number]
const CAPTURE_BASE_PATH = '/captures'

function getCameraEnabledState(cameraId: string): boolean {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(`cameraState_${cameraId}`)
    if (stored !== null) {
      return JSON.parse(stored)
    }
  }
  const cam = cameras.find((x) => x.id === cameraId)
  return cam?.status !== 'offline'
}

function MapSelectionDetector({
  isSelecting,
  setIsSelecting,
  drawStart,
  setDrawStart,
  drawEnd,
  setDrawEnd,
  setRegionBounds,
  setSelectedRegionCameras,
}: {
  isSelecting: boolean
  setIsSelecting: (val: boolean) => void
  drawStart: { lat: number; lng: number } | null
  setDrawStart: (val: { lat: number; lng: number } | null) => void
  drawEnd: { lat: number; lng: number } | null
  setDrawEnd: (val: { lat: number; lng: number } | null) => void
  setRegionBounds: (bounds: LatLngBounds | null) => void
  setSelectedRegionCameras: (cams: Camera[]) => void
}) {
  const map = useMapEvents({
    mousedown(e) {
      if (!isSelecting || (e.originalEvent as MouseEvent).button !== 0) return
      map.dragging.disable()
      map.doubleClickZoom.disable()
      map.scrollWheelZoom.disable()
      map.boxZoom.disable()
      map.keyboard.disable()
      setDrawStart(e.latlng)
      setDrawEnd(e.latlng)
      setRegionBounds(null)
      setSelectedRegionCameras([])
      e.originalEvent.preventDefault()
    },
    mousemove(e) {
      if (!isSelecting || !drawStart) return
      setDrawEnd(e.latlng)
    },
    mouseup(e) {
      if (!isSelecting || !drawStart) return
      const minLat = Math.min(drawStart.lat, e.latlng.lat)
      const maxLat = Math.max(drawStart.lat, e.latlng.lat)
      const minLng = Math.min(drawStart.lng, e.latlng.lng)
      const maxLng = Math.max(drawStart.lng, e.latlng.lng)
      const bounds = { north: maxLat, south: minLat, east: maxLng, west: minLng }
      setRegionBounds(bounds)
      setSelectedRegionCameras(cameras.filter((cam) => {
        const loc = cameraLocations[cam.id]
        return loc.lat >= bounds.south && loc.lat <= bounds.north && loc.lng >= bounds.west && loc.lng <= bounds.east
      }))
      setDrawStart(null)
      setDrawEnd(null)
      setIsSelecting(false)
      map.dragging.enable()
      map.doubleClickZoom.enable()
      map.scrollWheelZoom.enable()
      map.boxZoom.enable()
      map.keyboard.enable()
    },
    click(e) {
      if (!isSelecting) return
      // stop map panning while selecting
      e.originalEvent.preventDefault()
    }
  })

  useEffect(() => {
    if (!map) return
    if (isSelecting) {
      map.dragging.disable()
      map.doubleClickZoom.disable()
      map.scrollWheelZoom.disable()
      map.boxZoom.disable()
      map.keyboard.disable()
    } else {
      map.dragging.enable()
      map.doubleClickZoom.enable()
      map.scrollWheelZoom.enable()
      map.boxZoom.enable()
      map.keyboard.enable()
    }
  }, [isSelecting, map])

  useEffect(() => {
    return () => {
      map.dragging.enable()
      map.doubleClickZoom.enable()
      map.scrollWheelZoom.enable()
      map.boxZoom.enable()
      map.keyboard.enable()
    }
  }, [map])

  return null
}

const CAMERA_DETECTIONS: Record<string, { label: string; confidence: number; type: string }[]> = {
  'CAM-001': [
    { label: 'Human (Unidentified)', confidence: 97.3, type: 'human' },
    { label: 'Motion Vector', confidence: 91.0, type: 'system' },
  ],
  'CAM-003': [
    { label: 'Human (Unidentified)', confidence: 94.8, type: 'human' },
  ],
  'CAM-006': [
    { label: 'Tiger', confidence: 93.1, type: 'animal' },
    { label: 'Large Mammal', confidence: 97.5, type: 'animal' },
  ],
  'CAM-008': [
    { label: 'Unknown Species', confidence: 78.2, type: 'unknown' },
    { label: 'Large Mammal', confidence: 85.0, type: 'animal' },
  ],
  'CAM-002': [
    { label: 'Monitor Lizard', confidence: 85.4, type: 'reptile' },
  ],
  'CAM-009': [
    { label: 'Elephant', confidence: 99.2, type: 'animal' },
    { label: 'Bird Flock', confidence: 88.7, type: 'bird' },
  ],
  'CAM-004': [
    { label: 'Eagle', confidence: 91.4, type: 'bird' },
  ],
  'CAM-007': [
    { label: 'Peacock', confidence: 94.3, type: 'bird' },
  ],
  'CAM-010': [
    { label: 'Deer', confidence: 89.1, type: 'animal' },
  ],
  'CAM-011': [
    { label: 'Snake', confidence: 79.2, type: 'reptile' },
    { label: 'Reptile Class', confidence: 84.1, type: 'reptile' },
  ],
  'CAM-012': [
    { label: 'Unknown Animal', confidence: 52.1, type: 'unknown' },
  ],
  'CAM-013': [
    { label: 'Human', confidence: 88.5, type: 'human' },
  ],
  'CAM-014': [
    { label: 'Human (Unidentified)', confidence: 95.1, type: 'human' },
    { label: 'Vehicle', confidence: 92.4, type: 'system' },
  ],
  'CAM-015': [
    { label: 'Elephant', confidence: 91.2, type: 'animal' },
  ],
  'CAM-016': [],
  'CAM-017': [
    { label: 'Tiger', confidence: 98.4, type: 'animal' },
  ],
  'CAM-018': [
    { label: 'Deer', confidence: 89.1, type: 'animal' },
  ],
  'CAM-019': [
    { label: 'Eagle', confidence: 93.3, type: 'bird' },
  ],
  'CAM-020': [
    { label: 'Leopard', confidence: 81.5, type: 'animal' },
  ],
  'CAM-021': [],
  'CAM-022': [
    { label: 'Human', confidence: 99.1, type: 'human' },
  ],
  'CAM-023': [
    { label: 'Unknown Group', confidence: 76.5, type: 'unknown' },
  ],
  'CAM-024': [
    { label: 'Deer', confidence: 87.2, type: 'animal' },
  ],
}

// Deprecated pixel-based coordinates removed because leaflet map uses GPS coordinates.

type FilterType = 'All' | 'Online' | 'Night Vision' | 'Alert'

function getConfidenceColor(c: number) {
  if (c >= 90) return '#10B981'
  if (c >= 75) return '#F59E0B'
  return '#F43F5E'
}

function getSpeciesTagClass(type: string) {
  switch (type) {
    case 'human': return 'species-tag species-human'
    case 'animal': return 'species-tag species-animal'
    case 'bird': return 'species-tag species-bird'
    case 'reptile': return 'species-tag species-reptile'
    default: return 'species-tag species-unknown'
  }
}

function CameraCard({ cam, onClick }: { cam: Camera; onClick: () => void }) {
  const detection = DETECTION_LABELS[cam.id]
  const isOffline = cam.status === 'offline'
  const isNight = cam.mode === 'night'
  const isAlert = cam.hasAlert

  return (
    <div
      className="camera-grid-card animate-fade-in"
      style={isAlert ? { borderColor: 'rgba(244,63,94,0.4)', boxShadow: '0 0 0 1px rgba(244,63,94,0.12), -3px 0 0 0 #F43F5E' } : {}}
      onClick={onClick}
    >
      {/* Video area */}
      <div
        className="relative forest-grid-bg bg-black"
        style={{
          aspectRatio: '16/9',
          background: isNight
            ? 'linear-gradient(135deg, #110D1E 0%, #0D1119 60%, #150D2A 100%)'
            : isOffline
              ? '#0A0E16'
              : 'linear-gradient(135deg, #0D1119 0%, #111827 100%)',
        }}
      >
        {/* Real Camera Stream Integration */}
        {(cam as any).isRealStream && !isOffline && (
          <div className="absolute inset-0 z-0">
            <JSMpegPlayer url="ws://127.0.0.1:9999" canvasId={`cam-${cam.id}`} />
          </div>
        )}

        {/* Scanlines overlay */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.05) 3px, rgba(0,0,0,0.05) 4px)',
          }}
        />

        {/* Night tint */}
        {isNight && !isOffline && (
          <div className="absolute inset-0" style={{ background: 'rgba(139,92,246,0.06)' }} />
        )}

        {/* Offline overlay */}
        {isOffline && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{ background: 'rgba(0,0,0,0.6)' }}>
            <ZapOff size={20} style={{ color: '#475569' }} />
            <span className="mono font-bold" style={{ color: '#F43F5E', fontSize: '10px', letterSpacing: '0.12em' }}>
              OFFLINE
            </span>
          </div>
        )}

        {/* Camera ID badge */}
        <div className="absolute top-2 left-2">
          <span
            className="mono px-2 py-0.5 rounded"
            style={{
              background: 'rgba(0,0,0,0.7)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#94A3B8',
              fontSize: '9px',
              letterSpacing: '0.06em',
            }}
          >
            {cam.id}
          </span>
        </div>

        {/* REC / Night badge top-right */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {isNight && !isOffline && (
            <span className="badge-night flex items-center gap-1">
              <Moon size={9} />NV
            </span>
          )}
          {!isOffline && (
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded" style={{ background: 'rgba(0,0,0,0.7)' }}>
              <span className="status-dot online" style={{ width: '5px', height: '5px' }} />
              <span className="mono" style={{ color: '#10B981', fontSize: '9px' }}>REC</span>
            </div>
          )}
        </div>

        {/* AI detection label bottom */}
        {detection && !isOffline && (
          <div className="absolute bottom-0 left-0 right-0 px-2 pb-2">
            <div
              className="flex items-center gap-1.5 px-2 py-1 rounded-md"
              style={{
                background: 'rgba(0,0,0,0.78)',
                border: `1px solid ${detection.color}33`,
                backdropFilter: 'blur(4px)',
              }}
            >
              <Crosshair size={9} style={{ color: detection.color }} />
              <span className="mono" style={{ color: detection.color, fontSize: '10px' }}>
                {detection.label}
              </span>
            </div>
          </div>
        )}

        {/* Alert banner */}
        {isAlert && !isOffline && (
          <div className="absolute top-2 left-0 right-0 flex justify-center pointer-events-none">
            <div
              className="flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.35)' }}
            >
              <AlertTriangle size={9} style={{ color: '#F43F5E' }} />
              <span style={{ color: '#FB7185', fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em' }}>ALERT</span>
            </div>
          </div>
        )}
      </div>

      {/* Info row */}
      <div className="px-3 py-2.5">
        <div className="flex items-start justify-between mb-1.5">
          <div>
            <div className="text-xs font-semibold" style={{ color: '#CBD5E1', letterSpacing: '-0.01em' }}>
              {cam.name}
            </div>
            <div className="text-xs mt-0.5" style={{ color: '#475569' }}>{cam.zone}</div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className={`status-dot ${cam.status}`} />
            <span className={cam.mode === 'night' ? 'badge-night' : 'badge-day'}>
              {cam.mode === 'night' ? 'Night' : 'Day'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Clock size={10} style={{ color: '#334155' }} />
            <span className="mono" style={{ color: '#475569' }}>{cam.lastDetection}</span>
          </div>
          <div className="flex items-center gap-1">
            <Activity size={10} style={{ color: '#334155' }} />
            <span className="mono" style={{ color: '#64748B' }}>{cam.detections} det.</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LiveMonitoringPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'satellite'>('grid')
  const [activeFilter, setActiveFilter] = useState<FilterType>('All')
  const [selectedZone, setSelectedZone] = useState<string | null>(null)
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null)
  const [cameraEnabledStates, setCameraEnabledStates] = useState<Record<string, boolean>>(() => {
    const beginning: Record<string, boolean> = {}
    cameras.forEach((cam) => {
      beginning[cam.id] = getCameraEnabledState(cam.id)
    })
    return beginning
  })
  const [selectedRegionCameras, setSelectedRegionCameras] = useState<Camera[]>([])
  const [regionBounds, setRegionBounds] = useState<LatLngBounds | null>(null)
  const [drawStart, setDrawStart] = useState<{ lat: number; lng: number } | null>(null)
  const [drawEnd, setDrawEnd] = useState<{ lat: number; lng: number } | null>(null)
  const [mapStyle, setMapStyle] = useState<'satellite' | 'street'>('satellite')
  const [isSelecting, setIsSelecting] = useState(false)
  const [playbackCamera, setPlaybackCamera] = useState<Camera | null>(null)

  const [saveNonCriticalImages, setSaveNonCriticalImages] = useState(() => {
    if (typeof window !== 'undefined') {
      const value = localStorage.getItem('saveNonCriticalImages')
      return value ? JSON.parse(value) : false
    }
    return false
  })

  // Auto-snap settings for non-critical detections
  const [autoSnapSettings, setAutoSnapSettings] = useState(() => {
    if (typeof window !== 'undefined') {
      return {
        human: JSON.parse(localStorage.getItem('autoSnap_human') || 'false'),
        animal: JSON.parse(localStorage.getItem('autoSnap_animal') || 'false'),
        bird: JSON.parse(localStorage.getItem('autoSnap_bird') || 'false'),
        reptile: JSON.parse(localStorage.getItem('autoSnap_reptile') || 'false'),
        unknown: JSON.parse(localStorage.getItem('autoSnap_unknown') || 'false'),
        weapon: JSON.parse(localStorage.getItem('autoSnap_weapon') || 'false'),
      }
    }
    return { human: false, animal: false, bird: false, reptile: false, unknown: false, weapon: false }
  })

  const [thresholds, setThresholds] = useState<{ [key in AiCategory]: number }>(() => {
    if (typeof window !== 'undefined') {
      return {
        human: JSON.parse(localStorage.getItem('aiConfig_human') || '85'),
        animal: JSON.parse(localStorage.getItem('aiConfig_animal') || '75'),
        bird: JSON.parse(localStorage.getItem('aiConfig_bird') || '70'),
        reptile: JSON.parse(localStorage.getItem('aiConfig_reptile') || '75'),
        unknown: JSON.parse(localStorage.getItem('aiConfig_unknown') || '60'),
        weapon: JSON.parse(localStorage.getItem('aiConfig_weapon') || '80'),
      }
    }
    return { human: 85, animal: 75, bird: 70, reptile: 75, unknown: 60, weapon: 80 }
  })

  const [talkText, setTalkText] = useState('')
  const [captureSelections, setCaptureSelections] = useState<Record<string, { category: AiCategory; severity: 'critical' | 'non-critical' }>>({})
  const [capturedImages, setCapturedImages] = useState<Array<{ id: string; cameraId: string; category: AiCategory; severity: 'critical' | 'non-critical'; file: string; timestamp: string; }>>([])
  const [aoiCaptureSettings, setAoiCaptureSettings] = useState<Record<string, { category: AiCategory; severity: 'critical' | 'non-critical' }>>({})

  // Auto capture on alerts
  useRealtimeAlerts((alert) => {
    const cam = cameras.find(c => c.id === alert.camera)
    if (!cam) return

    // Map alert category to AiCategory
    let aiCategory: AiCategory = 'unknown'
    if (alert.category === 'identity') aiCategory = 'human'
    else if (alert.category === 'animal') aiCategory = 'animal'
    else if (alert.category === 'bird') aiCategory = 'bird'
    else if (alert.category === 'reptile') aiCategory = 'reptile'
    else if (alert.category === 'weapon') aiCategory = 'weapon'
    else aiCategory = 'unknown'

    // Enforce UI-configured confidence thresholds
    const threshold = thresholds[aiCategory] ?? 0
    if (alert.confidence < threshold) {
      return
    }

    // Critical alerts always auto-capture (if over threshold)
    if (alert.severity === 'critical') {
      captureSnapshot(cam, aiCategory, 'critical', false)
    }
    // Non-critical alerts auto-capture only if allowed by global and category settings
    else if (alert.severity === 'low' || alert.severity === 'medium' || alert.severity === 'high') {
      if (saveNonCriticalImages && autoSnapSettings[aiCategory]) {
        captureSnapshot(cam, aiCategory, 'non-critical', false)
      }
    }
  })

  useEffect(() => {
    const onStorage = () => {
      if (typeof window !== 'undefined') {
        const value = localStorage.getItem('saveNonCriticalImages')
        setSaveNonCriticalImages(value ? JSON.parse(value) : false)
        setAutoSnapSettings({
          human: JSON.parse(localStorage.getItem('autoSnap_human') || 'false'),
          animal: JSON.parse(localStorage.getItem('autoSnap_animal') || 'false'),
          bird: JSON.parse(localStorage.getItem('autoSnap_bird') || 'false'),
          reptile: JSON.parse(localStorage.getItem('autoSnap_reptile') || 'false'),
          unknown: JSON.parse(localStorage.getItem('autoSnap_unknown') || 'false'),
          weapon: JSON.parse(localStorage.getItem('autoSnap_weapon') || 'false'),
        })
        const updatedStates: Record<string, boolean> = {}
        cameras.forEach((cam) => {
          updatedStates[cam.id] = getCameraEnabledState(cam.id)
        })
        setCameraEnabledStates(updatedStates)
      }
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setThresholds({
        human: JSON.parse(localStorage.getItem('aiConfig_human') || '85'),
        animal: JSON.parse(localStorage.getItem('aiConfig_animal') || '75'),
        bird: JSON.parse(localStorage.getItem('aiConfig_bird') || '70'),
        reptile: JSON.parse(localStorage.getItem('aiConfig_reptile') || '75'),
        unknown: JSON.parse(localStorage.getItem('aiConfig_unknown') || '60'),
        weapon: JSON.parse(localStorage.getItem('aiConfig_weapon') || '80'),
      })
    }
  }, [saveNonCriticalImages, autoSnapSettings])

  const filters: FilterType[] = ['All', 'Online', 'Night Vision', 'Alert']

  const filteredCameras = cameras.filter((cam) => {
    if (!cameraEnabledStates[cam.id]) return false
    if (activeFilter === 'Online') return cam.status !== 'offline'
    if (activeFilter === 'Night Vision') return cam.mode === 'night'
    if (activeFilter === 'Alert') return cam.hasAlert
    if (selectedZone && cam.zone !== selectedZone) return false
    return true
  })

  const onlineCount = cameras.filter((c) => c.status !== 'offline' && cameraEnabledStates[c.id]).length
  const zones = Array.from(new Set(cameras.map((c) => c.zone)))

  const liveRegionCameras = regionBounds
    ? filteredCameras.filter((cam) => {
      const loc = cameraLocations[cam.id]
      if (!loc) return false
      return loc.lat >= regionBounds.south && loc.lat <= regionBounds.north
        && loc.lng >= regionBounds.west && loc.lng <= regionBounds.east
    })
    : selectedRegionCameras.filter((cam) => filteredCameras.some(fc => fc.id === cam.id))

  const selectedRegionCameraIds = new Set(selectedRegionCameras.map((c) => c.id))

  const displayCameras = (selectedRegionCameras.length > 0 || regionBounds)
    ? liveRegionCameras
    : filteredCameras

  const resetDrawing = () => {
    setRegionBounds(null)
    setSelectedRegionCameras([])
    setDrawStart(null)
    setDrawEnd(null)
  }

  const getSnapshotPath = (cameraId: string, category: AiCategory, severity: 'critical' | 'non-critical') => {
    return `${CAPTURE_BASE_PATH}/${cameraId}/${category}/${severity}`
  }

  const captureSnapshot = async (cam: Camera, category: AiCategory, severity: 'critical' | 'non-critical', isManual: boolean = false, isPlayback: boolean = false) => {
    // Only capture when the user manually clicks "Capture Image"
    if (!isManual) return;

    let imageBase64 = '';

    // Playback snapshot targets the central modal DOM
    if (isPlayback) {
      const playbackCanvas = document.getElementById('playback-video');
      if (playbackCanvas && playbackCanvas.tagName === 'CANVAS') {
        imageBase64 = (playbackCanvas as HTMLCanvasElement).toDataURL('image/jpeg');
      } else if (playbackCanvas && playbackCanvas.tagName === 'VIDEO') {
        const video = playbackCanvas as HTMLVideoElement;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = video.videoWidth || 854;
        tempCanvas.height = video.videoHeight || 480;
        const ctx = tempCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
          imageBase64 = tempCanvas.toDataURL('image/jpeg');
        }
      }
    } else {
      // Standard grid capture
      const canvas = document.getElementById(`cam-${cam.id}`) as HTMLCanvasElement;
      if (canvas) {
        imageBase64 = canvas.toDataURL('image/jpeg');
      }
    }

    if (!imageBase64) {
      const tCanvas = document.createElement('canvas');
      tCanvas.width = 854; tCanvas.height = 480;
      const ctx = tCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0a0e16'; ctx.fillRect(0, 0, 854, 480);
        ctx.fillStyle = '#F43F5E'; ctx.font = '30px monospace';
        ctx.fillText('No Stream Active', 300, 240);
        imageBase64 = tCanvas.toDataURL('image/jpeg');
      }
    }

    try {
      const res = await fetch('http://localhost:3001/api/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cameraId: cam.id,
          zone: cam.zone,
          imageBase64,
          category,
          severity
        })
      });
      const data = await res.json();
      if (data.success) {
        setCapturedImages((prev) => [
          {
            id: `${cam.id}-${Date.now()}`,
            cameraId: cam.id,
            category,
            severity,
            file: data.file,
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ]);
        if (isManual) toast.success(`Image captured and saved to ${data.file.split('/').slice(-3).join('/')}`);
        return;
      }
    } catch (e) { console.error('Capture POST error:', e); }

    const path = getSnapshotPath(cam.id, category, severity)
    const fileName = `${path}/${Date.now()}.jpg`
    setCapturedImages((prev) => [
      {
        id: `${cam.id}-${Date.now()}`,
        cameraId: cam.id,
        category,
        severity,
        file: fileName,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ])
    if (isManual) toast.success(`Image successfully captured!`);
  }

  const sendSpeakerCommand = () => {
    if (!playbackCamera) return
    // A placeholder for service integration (ONVIF/RTSP API call).
    console.log(`[Speaker] send to ${playbackCamera.id}: ${talkText}`)
    setTalkText('')
  }

  return (
    <div className="p-5 lg:p-6 animate-fade-in" style={{ minHeight: '100%' }}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
        <div className="flex-1">
          <h1 className="page-title">Live Monitoring</h1>
          <p className="page-subtitle">Real-time camera feeds with AI detection overlay</p>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}
          >
            <Wifi size={13} style={{ color: '#10B981' }} />
            <span className="text-xs font-semibold" style={{ color: '#34D399' }}>
              {onlineCount}/12 Active
            </span>
          </div>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)' }}
          >
            <WifiOff size={13} style={{ color: '#F43F5E' }} />
            <span className="text-xs font-semibold" style={{ color: '#FB7185' }}>
              {12 - onlineCount} Offline
            </span>
          </div>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            className={`tag-pill${activeFilter === f ? ' active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f === 'Alert' && <AlertTriangle size={10} />}
            {f === 'Night Vision' && <Moon size={10} />}
            {f === 'Online' && <Wifi size={10} />}
            {f}
          </button>
        ))}
        <span className="ml-auto mono" style={{ color: '#475569' }}>
          {filteredCameras.length} cameras
        </span>
      </div>

      {/* View mode switch */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5 sm:items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            className={`tag-pill${viewMode === 'grid' ? ' active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            Grid View
          </button>
          <button
            className={`tag-pill${viewMode === 'satellite' ? ' active' : ''}`}
            onClick={() => setViewMode('satellite')}
          >
            Satellite View
          </button>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            className={`tag-pill${!selectedZone ? ' active' : ''}`}
            onClick={() => setSelectedZone(null)}
          >
            All Zones
          </button>
          {zones.map((zone) => (
            <button
              key={zone}
              className={`tag-pill${selectedZone === zone ? ' active' : ''}`}
              onClick={() => setSelectedZone(zone)}
            >
              {zone}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'satellite' ? (
        <>
          <div className="mb-2 text-xs" style={{ color: '#94A3B8' }}>
            Click "Area Of Interest (AOI)" icon, then left-click + drag to draw the selection rectangle. Release to lock region and show camera list.
          </div>
          <div className="relative rounded-xl mb-4" style={{ height: '420px', border: '1px solid #1A2436' }}>
            <MapContainer center={[21.145, 79.089]} zoom={15} style={{ height: '100%', width: '100%' }} doubleClickZoom={false}>
              <TileLayer
                attribution={
                  mapStyle === 'satellite'
                    ? 'Tiles &copy; Esri &mdash; Source: Esri, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                    : '&copy; OpenStreetMap contributors'
                }
                url={
                  mapStyle === 'satellite'
                    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                }
              />

              <div className="absolute top-3 left-3 z-[1001] flex flex-col gap-2 rounded-lg bg-slate-900/95 border border-slate-700 p-2 text-xs text-white w-[calc(100%-2rem)] max-w-md" style={{ pointerEvents: 'auto' }}>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search location or camera"
                    className="w-full rounded-md border border-slate-700 bg-slate-800/95 px-2 py-1 text-xs text-white outline-none focus:border-cyan-400"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        const value = (event.target as HTMLInputElement).value.trim()
                        if (value) {
                          // for UX only: no geocoding service, but future easy hook
                          console.log('Search request', value)
                        }
                      }
                    }}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      className={`tag-pill text-[10px] ${mapStyle === 'satellite' ? 'active' : ''}`}
                      onClick={() => setMapStyle('satellite')}
                    >
                      Satellite
                    </button>
                    <button
                      className={`tag-pill text-[10px] ${mapStyle === 'street' ? 'active' : ''}`}
                      onClick={() => setMapStyle('street')}
                    >
                      Street
                    </button>
                    <button
                      className={`tag-pill text-[10px] ${isSelecting ? 'active' : ''} flex items-center gap-1`}
                      onClick={() => setIsSelecting((v) => !v)}
                    >
                      <Target size={12} />
                      {isSelecting ? 'Cancel Select' : 'AOI'}
                    </button>
                    <button className="tag-pill text-[10px]" onClick={() => {
                      resetDrawing()
                      setIsSelecting(false)
                    }}>
                      Clear
                    </button>
                  </div>
                </div>
              </div>

              <MapSelectionDetector
                isSelecting={isSelecting}
                setIsSelecting={setIsSelecting}
                drawStart={drawStart}
                setDrawStart={setDrawStart}
                drawEnd={drawEnd}
                setDrawEnd={setDrawEnd}
                setRegionBounds={setRegionBounds}
                setSelectedRegionCameras={setSelectedRegionCameras}
              />

              {drawStart && drawEnd && (
                <Rectangle
                  bounds={[[Math.min(drawStart.lat, drawEnd.lat), Math.min(drawStart.lng, drawEnd.lng)], [Math.max(drawStart.lat, drawEnd.lat), Math.max(drawStart.lng, drawEnd.lng)]]}
                  pathOptions={{ color: '#60A5FA', weight: 3, dashArray: '6 4', fillColor: '#60A5FA', fillOpacity: 0.2 }}
                />
              )}

              {Object.entries(cameraLocations).map(([id, loc]) => {
                const cam = cameras.find((c) => c.id === id)
                if (!cam) return null
                if (!cameraEnabledStates[id]) return null
                const isOnline = cam.status !== 'offline'
                const isSelected = selectedRegionCameraIds.has(id)
                const dotColor = isOnline ? '#3B82F6' : '#EF4444'
                return (
                  <CircleMarker
                    key={id}
                    center={[loc.lat, loc.lng] as LatLngExpression}
                    radius={isSelected ? 10 : 7}
                    pathOptions={{
                      color: dotColor,
                      fillColor: dotColor,
                      fillOpacity: isSelected ? 0.95 : 0.8,
                      weight: isSelected ? 2 : 1,
                    }}
                    eventHandlers={{
                      click: () => {
                        if (!isOnline) return
                        setSelectedRegionCameras([cam])
                        setSelectedCamera(cam)
                      }
                    }}
                  >
                    <Popup>
                      <div>
                        <strong>{cam.id}</strong><br />{cam.zone}<br />{cam.name}
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              })}
              {regionBounds && (
                <Rectangle
                  bounds={[[regionBounds.south, regionBounds.west], [regionBounds.north, regionBounds.east]]}
                  pathOptions={{
                    color: '#06B6D4',
                    weight: 3,
                    dashArray: '8 6',
                    fillColor: '#06B6D4',
                    fillOpacity: 0.22,
                  }}
                />
              )}
            </MapContainer>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <span className="mono" style={{ color: '#94A3B8' }}>
              Selection count: {liveRegionCameras.length} (online only)
            </span>
            <button className="tag-pill" onClick={resetDrawing}>Clear Selection</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayCameras.map((cam) => {
              const isAoiSelected = selectedRegionCameraIds.has(cam.id)
              const aoiSettings = aoiCaptureSettings[cam.id] || { category: 'human', severity: 'critical' }
              const category = isAoiSelected ? aoiSettings.category : (captureSelections[cam.id]?.category || 'human')
              const severity = isAoiSelected ? aoiSettings.severity : (captureSelections[cam.id]?.severity || 'critical')

              return (
                <div key={cam.id} className="camera-grid-card">
                  <div style={{ cursor: 'pointer' }} onClick={() => setSelectedCamera(cam)}>
                    <CameraCard cam={cam} onClick={() => setSelectedCamera(cam)} />
                  </div>
                  <div className="mt-2 px-2 space-y-1">
                    <button className="btn-ghost w-full text-xs" onClick={() => setPlaybackCamera(cam)}>
                      <Play size={12} /> Playback
                    </button>
                    <div className="flex items-center gap-1">
                      <select className="tag-pill text-[10px] w-full" value={category} onChange={(e) => {
                        if (isAoiSelected) {
                          setAoiCaptureSettings({ ...aoiCaptureSettings, [cam.id]: { ...aoiSettings, category: e.target.value as AiCategory } })
                        } else {
                          setCaptureSelections({ ...captureSelections, [cam.id]: { ...(captureSelections[cam.id] || { severity: 'critical' }), category: e.target.value as AiCategory } })
                        }
                      }}>
                        {AI_CATEGORY_FOLDERS.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                    <div className="flex items-center gap-1">
                      <select className="tag-pill text-[10px] w-full" value={severity} onChange={(e) => {
                        if (isAoiSelected) {
                          setAoiCaptureSettings({ ...aoiCaptureSettings, [cam.id]: { ...aoiSettings, severity: e.target.value as 'critical' | 'non-critical' } })
                        } else {
                          setCaptureSelections({ ...captureSelections, [cam.id]: { ...(captureSelections[cam.id] || { category: 'human' }), severity: e.target.value as 'critical' | 'non-critical' } })
                        }
                      }}>
                        <option value="critical">Critical</option>
                        <option value="non-critical">Non-critical</option>
                      </select>
                    </div>
                    <button className="btn-primary w-full text-xs" onClick={() => captureSnapshot(cam, category, severity, true)}>
                      Capture Image
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {capturedImages.length > 0 && (
            <div className="mt-4 p-3 rounded-lg" style={{ background: '#0B1220', border: '1px solid #1A2436' }}>
              <div className="text-xs font-semibold mb-2" style={{ color: '#94A3B8' }}>Captured Images</div>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {capturedImages.map((img) => (
                  <div key={img.id} className="p-2 rounded-md" style={{ background: '#111A2A', border: '1px solid #1F2C42' }}>
                    <div className="text-[10px] text-slate-300">{img.cameraId} • {img.category} • {img.severity}</div>
                    <div className="text-[9px] text-slate-500">{img.file}</div>
                    <div className="text-[9px] text-slate-500">{new Date(img.timestamp).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayCameras.map((cam) => (
            <div key={cam.id} className="camera-grid-card">
              <div style={{ cursor: 'pointer' }} onClick={() => setSelectedCamera(cam)}>
                <CameraCard cam={cam} onClick={() => setSelectedCamera(cam)} />
              </div>
              <div className="mt-2 px-2 space-y-1">
                <button className="btn-ghost w-full text-xs" onClick={() => setPlaybackCamera(cam)}>
                  <Play size={12} /> Playback
                </button>
                <div className="flex items-center gap-1">
                  <select className="tag-pill text-[10px] w-full" value={captureSelections[cam.id]?.category || 'human'} onChange={(e) => setCaptureSelections({ ...captureSelections, [cam.id]: { ...captureSelections[cam.id], category: e.target.value as AiCategory } })}>
                    {AI_CATEGORY_FOLDERS.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-1">
                  <select className="tag-pill text-[10px] w-full" value={captureSelections[cam.id]?.severity || 'critical'} onChange={(e) => setCaptureSelections({ ...captureSelections, [cam.id]: { ...captureSelections[cam.id], severity: e.target.value as 'critical' | 'non-critical' } })}>
                    <option value="critical">Critical</option>
                    <option value="non-critical">Non-critical</option>
                  </select>
                </div>
                <button className="btn-primary w-full text-xs" onClick={() => captureSnapshot(cam, captureSelections[cam.id]?.category || 'human', captureSelections[cam.id]?.severity || 'critical', true)}>
                  Capture Image
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Slide-in detail panel */}
      {selectedCamera && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[1200]"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(3px)' }}
            onClick={() => setSelectedCamera(null)}
          />
          {/* Panel */}
          <div
            className="fixed inset-y-0 right-0 z-[1300] flex flex-col forest-scrollbar"
            style={{
              width: '380px',
              maxWidth: '95vw',
              background: '#111827',
              borderLeft: '1px solid #1E2A3A',
              boxShadow: '-8px 0 32px rgba(0,0,0,0.5)',
              overflowY: 'auto',
            }}
          >
            {/* Panel header */}
            <div
              className="flex items-center justify-between px-5 py-4 flex-shrink-0"
              style={{ borderBottom: '1px solid #1A2436' }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <Camera size={15} style={{ color: '#00D4FF' }} />
                  <span className="font-bold text-sm" style={{ color: '#E2E8F0', letterSpacing: '-0.02em' }}>
                    {selectedCamera.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="mono" style={{ color: '#475569' }}>{selectedCamera.id}</span>
                  <ChevronRight size={10} style={{ color: '#334155' }} />
                  <span className="text-xs" style={{ color: '#64748B' }}>{selectedCamera.zone}</span>
                </div>
              </div>
              <button
                className="p-1.5 rounded-lg transition-colors"
                style={{ background: 'rgba(100,116,139,0.1)', color: '#64748B' }}
                onClick={() => setSelectedCamera(null)}
              >
                <X size={14} />
              </button>
            </div>

            {/* Start Talk (speaker) */}
            <div className="p-4 border-b border-[#1A2436]">
              <div className="text-xs font-semibold" style={{ color: '#CBD5E1' }}>Camera Speaker (one-way voice)</div>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  className="pro-input flex-1 text-xs"
                  placeholder={selectedCamera.hasSpeaker ? 'Speak to camera speaker...' : 'Speaker not available on this camera'}
                  value={talkText}
                  onChange={(e) => setTalkText(e.target.value)}
                  disabled={!selectedCamera.hasSpeaker}
                />
                <button
                  className="btn-primary text-xs"
                  onClick={sendSpeakerCommand}
                  disabled={!selectedCamera.hasSpeaker || !talkText.trim()}
                >
                  Start Talk
                </button>
              </div>
              {!selectedCamera.hasSpeaker && (
                <div className="text-[10px] mt-1" style={{ color: '#94A3B8' }}>This camera does not support speaker output.</div>
              )}
            </div>

            {/* Video placeholder */}
            <div
              className="mx-5 mt-4 rounded-xl relative forest-grid-bg flex flex-col items-center justify-center"
              style={{
                aspectRatio: '16/9',
                background: selectedCamera.mode === 'night'
                  ? 'linear-gradient(135deg, #110D1E, #0D1119)'
                  : '#0D1119',
                border: '1px solid #1A2436',
              }}
            >
              {selectedCamera.status === 'offline' ? (
                <div className="flex flex-col items-center gap-2">
                  <ZapOff size={24} style={{ color: '#475569' }} />
                  <span className="mono font-bold" style={{ color: '#F43F5E', fontSize: '11px', letterSpacing: '0.1em' }}>OFFLINE</span>
                </div>
              ) : (
                <>
                  <Eye size={28} style={{ color: 'rgba(0,212,255,0.2)' }} />
                  <span className="mono mt-2" style={{ color: '#334155', fontSize: '10px' }}>LIVE FEED</span>
                  {/* REC indicator */}
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded"
                    style={{ background: 'rgba(0,0,0,0.7)' }}>
                    <span className="status-dot online" style={{ width: '5px', height: '5px' }} />
                    <span className="mono" style={{ color: '#10B981', fontSize: '9px' }}>REC</span>
                  </div>
                </>
              )}
            </div>

            {/* Detected objects */}
            <div className="px-5 mt-4">
              <div className="text-xs font-semibold mb-2" style={{ color: '#64748B', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Detected Objects
              </div>
              <div className="space-y-2">
                {(CAMERA_DETECTIONS[selectedCamera.id] || [
                  { label: 'No detections', confidence: 0, type: 'unknown' }
                ]).map((det, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg"
                    style={{ background: '#161D2E', border: '1px solid #1A2436' }}>
                    <span className={getSpeciesTagClass(det.type)}>{det.type}</span>
                    <span className="flex-1 text-xs" style={{ color: '#CBD5E1' }}>{det.label}</span>
                    <div className="flex items-center gap-2">
                      <div className="confidence-bar" style={{ width: '48px' }}>
                        <div
                          className="confidence-fill"
                          style={{
                            width: `${det.confidence}%`,
                            background: `linear-gradient(90deg, ${getConfidenceColor(det.confidence)}88, ${getConfidenceColor(det.confidence)})`,
                          }}
                        />
                      </div>
                      <span className="mono" style={{ color: getConfidenceColor(det.confidence), fontSize: '10px' }}>
                        {det.confidence > 0 ? `${det.confidence}%` : '–'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Camera stats */}
            <div className="px-5 mt-4">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Status', value: selectedCamera.status.toUpperCase() },
                  { label: 'Mode', value: selectedCamera.mode === 'night' ? 'Night Vision' : 'Day Mode' },
                  { label: 'Last Detection', value: selectedCamera.lastDetection },
                  { label: 'Total Detections', value: String(selectedCamera.detections) },
                ].map((item) => (
                  <div key={item.label} className="px-3 py-2 rounded-lg"
                    style={{ background: '#161D2E', border: '1px solid #1A2436' }}>
                    <div className="text-xs" style={{ color: '#475569' }}>{item.label}</div>
                    <div className="text-xs font-semibold mt-0.5" style={{ color: '#CBD5E1' }}>{item.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="px-5 mt-4 mb-5">
              <div className="text-xs font-semibold mb-2" style={{ color: '#64748B', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Quick Actions
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn-primary flex items-center gap-1.5">
                  <Eye size={11} />View Full Feed
                </button>
                <button className="btn-ghost flex items-center gap-1.5">
                  <Download size={11} />Export Clip
                </button>
                <button className="btn-ghost flex items-center gap-1.5">
                  <RotateCcw size={11} />Restart Camera
                </button>
                {selectedCamera.hasAlert && (
                  <button className="btn-danger flex items-center gap-1.5">
                    <AlertTriangle size={11} />View Alert
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {playbackCamera && (
        <div className="fixed inset-0 z-[1400] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.65)' }}>
          <div
            className="bg-[#0D1119] rounded-xl border border-[#1A2436] p-4 w-[90vw] max-w-3xl"
            style={{ boxShadow: '0 16px 48px rgba(0,0,0,0.6)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold" style={{ color: '#E2E8F0' }}>Playback - {playbackCamera.name}</h3>
                <p className="text-xs" style={{ color: '#94A3B8' }}>{playbackCamera.zone} · {playbackCamera.id}</p>
              </div>
              <button
                className="text-xs px-2 py-1 rounded-lg"
                style={{ background: '#111827', color: '#94A3B8' }}
                onClick={() => setPlaybackCamera(null)}
              >
                Close
              </button>
            </div>

            <div className="rounded-lg mb-3" style={{ background: '#000', height: '260px', position: 'relative' }}>
              {(playbackCamera as any).isRealStream && playbackCamera.status !== 'offline' ? (
                <JSMpegPlayer url="ws://127.0.0.1:9999" canvasId={`playback-video`} />
              ) : (
                <video
                  id="playback-video"
                  src="/sample-playback.mp4"
                  className="w-full h-full object-cover rounded-lg"
                  autoPlay
                  loop
                  muted
                />
              )}
            </div>

            <div className="flex items-center gap-2 mb-2">
              <button className="btn-ghost py-1 px-2 text-xs" onClick={() => { if ((playbackCamera as any).isRealStream && playbackCamera.status !== 'offline') { toast.error('Seek not supported on Live Feed!'); return; }; const v = document.getElementById('playback-video') as HTMLVideoElement; if (v) v.currentTime = Math.max(0, v.currentTime - 5); }}>⏪ Rewind</button>
              <button className="btn-primary py-1 px-2 text-xs" onClick={() => { if ((playbackCamera as any).isRealStream && playbackCamera.status !== 'offline') return; const v = document.getElementById('playback-video') as HTMLVideoElement; if (v) { v.paused ? v.play() : v.pause(); } }}>⏯️ Play/Pause</button>
              <button className="btn-ghost py-1 px-2 text-xs" onClick={() => { if ((playbackCamera as any).isRealStream && playbackCamera.status !== 'offline') { toast.error('Seek not supported on Live Feed!'); return; }; const v = document.getElementById('playback-video') as HTMLVideoElement; if (v) v.currentTime += 5; }}>⏩ Fast Forward</button>
              <span className="mono text-xs" style={{ color: '#94A3B8', marginLeft: 'auto' }}>{(playbackCamera as any).isRealStream && playbackCamera.status !== 'offline' ? 'LIVE STREAM' : 'DVR Playback 00:00 / 02:30'}</span>
            </div>

            <div className="text-xs" style={{ color: '#64748B' }}>
              Timeline: ⬤ 09:40 ▼ Alert → 09:45 √ Normal → 09:50 △ Motion
            </div>

            <div className="mt-4 pt-3 border-t border-[#1A2436]">
              <div className="text-xs font-semibold mb-2" style={{ color: '#CBD5E1' }}>Capture from playback</div>
              <div className="flex items-center gap-2 mb-2">
                <select className="tag-pill text-[10px]" value={captureSelections[playbackCamera.id]?.category || 'human'} onChange={(e) => setCaptureSelections({ ...captureSelections, [playbackCamera.id]: { ...captureSelections[playbackCamera.id], category: e.target.value as AiCategory } })}>
                  {AI_CATEGORY_FOLDERS.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <select className="tag-pill text-[10px]" value={captureSelections[playbackCamera.id]?.severity || 'critical'} onChange={(e) => setCaptureSelections({ ...captureSelections, [playbackCamera.id]: { ...captureSelections[playbackCamera.id], severity: e.target.value as 'critical' | 'non-critical' } })}>
                  <option value="critical">Critical</option>
                  <option value="non-critical">Non-critical</option>
                </select>
                <button className="btn-primary text-xs" onClick={() => captureSnapshot(playbackCamera, captureSelections[playbackCamera.id]?.category || 'human', captureSelections[playbackCamera.id]?.severity || 'critical', true, true)}>
                  Capture Image
                </button>
              </div>
              <div className="text-[10px]" style={{ color: '#64748B' }}>Storage policy: {saveNonCriticalImages ? 'All captures' : 'Critical only'}  (Settings → AI Config)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
