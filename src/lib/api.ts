const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
import { detectionLogs, speciesData, zoneActivityData, weeklyTrend, topSpecies, identityRecords } from '../data/mockData'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  try {
    const response = await fetch(url, { ...options, headers })
    if (!response.ok) {
      throw new ApiError(response.status, `API Error: ${response.statusText}`)
    }
    // Handle 204 No Content
    if (response.status === 204) return {} as T;
    return response.json()
  } catch (error) {
    console.error(`API Request Failed: ${endpoint}`, error)
    throw error
  }
}

// ── Dashboard Metrics ──
export const fetchDashboardMetrics = () => request<any>('/metrics/dashboard')

// ── Detection Logs ──
export const fetchDetectionLogs = async (params: Record<string, any> = {}) => {
  return Promise.resolve(detectionLogs)
}

// ── Alerts & Incidents ──
export const fetchAlerts = () => request<any[]>('/alerts')
export const fetchAlertById = (id: string) => request<any>(`/alerts/${id}`)
export const resolveAlert = (id: string, resolution: any) => request<any>(`/alerts/${id}/resolve`, {
  method: 'POST',
  body: JSON.stringify(resolution)
})

// ── Species Database & Analytics ──
export const fetchSpeciesAnalytics = async () => {
  return Promise.resolve({
    speciesData,
    zoneActivityData,
    weeklyTrend,
    topSpecies
  })
}
export const fetchSpeciesDatabase = () => request<any[]>('/species/database')
export const updateSpeciesRecord = (id: string, data: any) => request<any>(`/species/database/${id}`, {
  method: 'PATCH',
  body: JSON.stringify(data)
})

// ── Identity Verification ──
export const fetchIdentityRecords = async () => {
  return Promise.resolve(identityRecords)
}
export const flagIdentity = (id: string, reason: string) => request<any>(`/identities/${id}/flag`, {
  method: 'POST',
  body: JSON.stringify({ reason })
})

// ── Settings ──
export const fetchSettings = () => request<any>('/settings')
export const updateSettings = (settings: any) => request<any>('/settings', {
  method: 'PUT',
  body: JSON.stringify(settings)
})
