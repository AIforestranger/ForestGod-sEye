import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import {
  ChevronLeft, Camera, MapPin, Clock, Shield, AlertTriangle,
  AlertOctagon, FileText, Download, CheckCircle, ArrowUpCircle,
  UserPlus, Send, Image, ChevronRight, Folder,
} from 'lucide-react'
import { criticalAlerts, detectionLogs } from '../data/mockData'

const TIMELINE = [
  { time: '09:47:22', icon: AlertOctagon, color: '#F43F5E', title: 'Alert Triggered', desc: 'AI detected unidentified human at North Gate Entry. Confidence: 97.3%' },
  { time: '09:47:24', icon: Camera, color: '#00D4FF', title: 'Snapshot Captured', desc: 'High-resolution frame captured from CAM-001. Identity verification initiated.' },
  { time: '09:47:28', icon: Shield, color: '#F43F5E', title: 'Identity Check Failed', desc: 'Face recognition returned NO MATCH against authorized personnel database (4 records).' },
  { time: '09:47:35', icon: AlertTriangle, color: '#F59E0B', title: 'Critical Alert Raised', desc: 'Incident ALT-001 created. Alert escalated to dashboard with Critical severity.' },
  { time: '09:48:10', icon: FileText, color: '#8B5CF6', title: 'Incident Log Created', desc: 'Detailed event log generated. Evidence package compiled for review.' },
]

const STATUS_STEPS = [
  { label: 'New', desc: 'Alert triggered' },
  { label: 'Reviewing', desc: 'Under investigation' },
  { label: 'Escalated', desc: 'Ranger dispatched' },
  { label: 'Resolved', desc: 'Incident closed' },
]

export default function IncidentDetailsPage() {
  const { id } = useParams({ strict: false }) as any
  let incident = criticalAlerts.find((a) => a.id === id)
  if (!incident) {
    const log = detectionLogs.find((l) => l.id === id)
    if (log) {
      incident = {
        id: log.id,
        title: `Report: ${log.species}`,
        severity: log.alertLevel,
        description: `Auto-generated incident report from detection log ${log.id}.`,
        cameraId: log.cameraId,
        zone: log.zone,
        timestamp: log.timestamp,
        confidence: log.confidence,
        detectedClass: log.type,
      } as any
    } else {
      incident = criticalAlerts[0]
    }
  }

  const [note, setNote] = useState('')
  const [activeStep, setActiveStep] = useState(0) // 0-indexed, step 0 = "New" is active
  
  const handleDownloadAll = () => {
    alert('Downloading Evidence Package (ZIP)...')
  }

  const handleEscalate = () => {
    setActiveStep(2) // Escalate step
  }

  const handleAssignRanger = () => {
    alert('Assign Ranger dialog opened.')
  }

  const handleResolve = () => {
    setActiveStep(3) // Resolved step
  }

  const handleSubmitExport = () => {
    const reportData = {
      ...incident,
      notes: note,
      status: STATUS_STEPS[activeStep].label
    }
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `incident_report_${incident.id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    // reset note
    setNote('')
  }

  return (
    <div className="p-5 lg:p-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-5">
        <Link
          to="/alerts"
          className="flex items-center gap-1.5 text-xs transition-colors"
          style={{ color: '#64748B' }}
        >
          <ChevronLeft size={14} />
          Critical Alerts
        </Link>
        <ChevronRight size={12} style={{ color: '#334155' }} />
        <span className="flex items-center gap-1.5">
          <Folder size={12} style={{ color: '#475569' }} />
          <span className="text-xs" style={{ color: '#94A3B8' }}>Incidents</span>
        </span>
        <ChevronRight size={12} style={{ color: '#334155' }} />
        <span className="mono" style={{ color: '#00D4FF', fontSize: '12px' }}>{incident.id}</span>
      </div>

      {/* Page title */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <h1 className="page-title">{incident.title}</h1>
            <span className="alert-severity-critical">CRITICAL</span>
          </div>
          <p className="page-subtitle">{incident.description}</p>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* LEFT — 60% */}
        <div className="xl:col-span-3 space-y-5">
          {/* Large snapshot */}
          <div
            className="relative rounded-2xl overflow-hidden forest-grid-bg"
            style={{
              aspectRatio: '16/9',
              background: 'linear-gradient(135deg, #0D1119 0%, #111827 100%)',
              border: '1px solid rgba(244,63,94,0.25)',
              boxShadow: '0 0 32px rgba(244,63,94,0.08)',
            }}
          >
            {/* Scanlines */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 4px)' }}
            />

            {/* Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
              <Image size={40} style={{ color: 'rgba(0,212,255,0.15)' }} />
              <div
                className="mono font-bold px-3 py-1 rounded"
                style={{
                  background: 'rgba(0,212,255,0.08)',
                  border: '1px solid rgba(0,212,255,0.2)',
                  color: '#00A8CC',
                  fontSize: '11px',
                  letterSpacing: '0.1em',
                }}
              >
                SNAPSHOT CAPTURED
              </div>
            </div>

            {/* Corner badges */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="alert-severity-critical flex items-center gap-1">
                <AlertOctagon size={9} />CRITICAL
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <span className="mono px-2 py-0.5 rounded" style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(255,255,255,0.1)', color: '#64748B', fontSize: '9px' }}>
                CAM-001
              </span>
            </div>
            {/* Timestamp overlay */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div
                className="flex items-center gap-1.5 px-2 py-1 rounded"
                style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
              >
                <Clock size={10} style={{ color: '#64748B' }} />
                <span className="mono" style={{ color: '#94A3B8', fontSize: '10px' }}>{incident.timestamp}</span>
              </div>
              <div
                className="flex items-center gap-1.5 px-2 py-1 rounded"
                style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', backdropFilter: 'blur(4px)' }}
              >
                <Shield size={10} style={{ color: '#F43F5E' }} />
                <span className="mono font-bold" style={{ color: '#FB7185', fontSize: '10px' }}>NO MATCH</span>
              </div>
            </div>
          </div>

          {/* Event Timeline */}
          <div className="chart-container">
            <div className="chart-header">
              <div>
                <div className="chart-title">Event Timeline</div>
                <div className="chart-subtitle">Chronological sequence of incident events</div>
              </div>
              <span className="mono" style={{ color: '#334155' }}>{TIMELINE.length} events</span>
            </div>
            <div className="space-y-0">
              {TIMELINE.map((event, i) => (
                <div key={i} className="flex gap-3 relative">
                  {/* Connector line */}
                  {i < TIMELINE.length - 1 && (
                    <div
                      className="absolute left-5 top-9 bottom-0 w-px"
                      style={{ background: 'linear-gradient(to bottom, #1E2A3A, transparent)' }}
                    />
                  )}
                  {/* Icon */}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-1"
                    style={{ background: `${event.color}15`, border: `1px solid ${event.color}30` }}
                  >
                    <event.icon size={14} style={{ color: event.color }} />
                  </div>
                  {/* Content */}
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold" style={{ color: '#E2E8F0', letterSpacing: '-0.01em' }}>
                        {event.title}
                      </span>
                      <span className="mono" style={{ color: '#475569' }}>{event.time}</span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: '#64748B' }}>{event.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Evidence */}
          <div className="chart-container">
            <div className="chart-header">
              <div>
                <div className="chart-title">Evidence Package</div>
                <div className="chart-subtitle">Captured assets for this incident</div>
              </div>
              <button className="btn-ghost flex items-center gap-1.5" onClick={handleDownloadAll}>
                <Download size={12} />Download All
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {['Snapshot Frame', 'Video Clip 30s', 'Detection Data'].map((item) => (
                <div
                  key={item}
                  className="flex flex-col items-center justify-center gap-2 py-4 rounded-lg cursor-pointer transition-all"
                  style={{ background: '#161D2E', border: '1px solid #1A2436' }}
                >
                  <Image size={20} style={{ color: '#334155' }} />
                  <span className="text-xs text-center" style={{ color: '#64748B' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT — 40% */}
        <div className="xl:col-span-2 space-y-4">
          {/* Metadata card */}
          <div className="chart-container">
            <div className="chart-title mb-3">Incident Metadata</div>
            <div className="space-y-2">
              {[
                { label: 'Incident ID', value: incident.id, icon: FileText, mono: true, color: '#00D4FF' },
                { label: 'Camera', value: incident.cameraId, icon: Camera, mono: true, color: '#94A3B8' },
                { label: 'Zone', value: incident.zone, icon: MapPin, mono: false, color: '#94A3B8' },
                { label: 'Timestamp', value: incident.timestamp, icon: Clock, mono: true, color: '#94A3B8' },
                { label: 'Confidence', value: `${incident.confidence}%`, icon: AlertTriangle, mono: true, color: '#10B981' },
                { label: 'Detection Class', value: incident.detectedClass, icon: Shield, mono: false, color: '#94A3B8' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-1.5"
                  style={{ borderBottom: '1px solid #1A2436' }}>
                  <div className="flex items-center gap-2">
                    <item.icon size={11} style={{ color: '#334155' }} />
                    <span className="text-xs" style={{ color: '#475569' }}>{item.label}</span>
                  </div>
                  <span
                    className={item.mono ? 'mono font-semibold' : 'text-xs font-medium'}
                    style={{ color: item.color, fontSize: item.mono ? '10px' : '12px' }}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
              {/* Identity status special row */}
              <div className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2">
                  <Shield size={11} style={{ color: '#334155' }} />
                  <span className="text-xs" style={{ color: '#475569' }}>Identity Status</span>
                </div>
                <span
                  className="mono font-bold"
                  style={{
                    background: 'rgba(244,63,94,0.12)', color: '#FB7185',
                    border: '1px solid rgba(244,63,94,0.28)', borderRadius: '5px',
                    padding: '2px 7px', fontSize: '9px', fontWeight: 700, letterSpacing: '0.08em',
                  }}
                >
                  NO MATCH
                </span>
              </div>
            </div>
          </div>

          {/* Status tracker */}
          <div className="chart-container">
            <div className="chart-title mb-3">Investigation Status</div>
            <div className="space-y-2">
              {STATUS_STEPS.map((step, i) => {
                const isActive = i === activeStep
                const isCompleted = i < activeStep
                return (
                  <div
                    key={step.label}
                    className="flex items-center gap-3 py-2 px-3 rounded-lg transition-all"
                    style={{
                      background: isActive ? 'rgba(0,212,255,0.06)' : 'transparent',
                      border: isActive ? '1px solid rgba(0,212,255,0.18)' : '1px solid transparent',
                    }}
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                      style={{
                        background: isActive
                          ? 'rgba(0,212,255,0.15)'
                          : isCompleted
                            ? 'rgba(16,185,129,0.15)'
                            : '#161D2E',
                        border: isActive
                          ? '1px solid #00D4FF'
                          : isCompleted
                            ? '1px solid #10B981'
                            : '1px solid #1A2436',
                        color: isActive ? '#00D4FF' : isCompleted ? '#10B981' : '#334155',
                      }}
                    >
                      {isCompleted ? <CheckCircle size={12} /> : i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold" style={{ color: isActive ? '#00D4FF' : isCompleted ? '#34D399' : '#475569' }}>
                        {step.label}
                      </div>
                      <div className="text-xs" style={{ color: '#334155' }}>{step.desc}</div>
                    </div>
                    {isActive && (
                      <span
                        className="mono"
                        style={{
                          background: 'rgba(0,212,255,0.1)', color: '#00D4FF',
                          border: '1px solid rgba(0,212,255,0.22)', borderRadius: '4px',
                          padding: '1px 6px', fontSize: '9px', fontWeight: 700,
                        }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* AI Analysis */}
          <div className="chart-container">
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-5 h-5 rounded flex items-center justify-center text-xs"
                style={{ background: 'rgba(0,212,255,0.12)', border: '1px solid rgba(0,212,255,0.2)' }}
              >
                ✦
              </div>
              <div className="chart-title">AI Analysis</div>
            </div>
            <div className="space-y-2 text-xs leading-relaxed" style={{ color: '#64748B' }}>
              <p>
                <span style={{ color: '#94A3B8', fontWeight: 600 }}>Detection Quality:</span> High-confidence detection at 97.3%. Subject clearly visible in frame with optimal lighting conditions.
              </p>
              <p>
                <span style={{ color: '#94A3B8', fontWeight: 600 }}>Identity Analysis:</span> Facial landmarks extracted and compared against all 4 authorized personnel records. Zero probability match. Subject is unknown to the system.
              </p>
              <p>
                <span style={{ color: '#94A3B8', fontWeight: 600 }}>Behavioral Indicators:</span> Subject detected moving toward restricted access point at North Gate. Approach pattern inconsistent with authorized entry procedures.
              </p>
              <p>
                <span style={{ color: '#F43F5E', fontWeight: 600 }}>Recommendation:</span> Immediate ranger dispatch to Zone A. Subject should be detained for identity verification. Review adjacent camera feeds (CAM-007, CAM-012).
              </p>
            </div>
          </div>

          {/* Ranger Notes */}
          <div className="chart-container">
            <div className="chart-title mb-3">Ranger Notes</div>
            <textarea
              className="pro-input w-full resize-none"
              rows={4}
              placeholder="Add investigation notes, observations, or follow-up actions..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ fontFamily: 'Inter, sans-serif', lineHeight: '1.6' }}
            />
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button className="btn-danger flex items-center justify-center gap-1.5" onClick={handleEscalate}>
              <ArrowUpCircle size={13} />Escalate
            </button>
            <button className="btn-ghost flex items-center justify-center gap-1.5" onClick={handleAssignRanger}>
              <UserPlus size={13} />Assign Ranger
            </button>
            <button className="btn-ghost flex items-center justify-center gap-1.5 col-span-2" style={{ color: '#10B981', borderColor: 'rgba(16,185,129,0.25)' }} onClick={handleResolve}>
              <CheckCircle size={13} />Mark Resolved
            </button>
            <button className="btn-primary flex items-center justify-center gap-1.5 col-span-2" onClick={handleSubmitExport}>
              <Send size={13} />Submit Notes & Export Report
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
