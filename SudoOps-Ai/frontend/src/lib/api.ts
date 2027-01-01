import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

/* ═════════════════════════════════════════════
   API — axios client for the Django BFF (/api/v1).
   Vite proxies /api → :8000 in dev, so calls are
   same-origin. Attaches the JWT access token,
   refreshes it once on 401, and fires
   SESSION_EXPIRED when the session can't be renewed.
   ═════════════════════════════════════════════ */

const KEYS = {
  access: 'sudoops-access',
  refresh: 'sudoops-refresh',
  sessionJti: 'sudoops-session-jti',
}

export const SESSION_EXPIRED = 'sudoops:session-expired'

const claim = (jwt: string, name: string): string | null => {
  try {
    const payload = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return payload[name] ?? null
  } catch { return null }
}

export const tokens = {
  access: () => localStorage.getItem(KEYS.access),
  refresh: () => localStorage.getItem(KEYS.refresh),
  // JTI of the refresh token issued at sign-in — matches the backend Session row
  sessionJti: () => localStorage.getItem(KEYS.sessionJti),

  startSession(access: string, refresh: string) {
    localStorage.setItem(KEYS.access, access)
    localStorage.setItem(KEYS.refresh, refresh)
    const jti = claim(refresh, 'jti')
    if (jti) localStorage.setItem(KEYS.sessionJti, jti)
  },
  rotate(access: string, refresh?: string) {
    localStorage.setItem(KEYS.access, access)
    if (refresh) localStorage.setItem(KEYS.refresh, refresh)
  },
  clear() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k))
  },
}

export const api = axios.create({ baseURL: '/api/v1' })

api.interceptors.request.use((config) => {
  const access = tokens.access()
  if (access) config.headers.Authorization = `Bearer ${access}`
  return config
})

// Single-flight refresh so parallel 401s share one /auth/refresh call
let refreshing: Promise<string | null> | null = null
const refreshAccess = () => {
  if (!refreshing) {
    const refresh = tokens.refresh()
    refreshing = (refresh
      ? axios.post('/api/v1/auth/refresh', { refresh }).then(({ data }) => {
          tokens.rotate(data.access, data.refresh)
          return data.access as string
        })
      : Promise.resolve(null)
    )
      .catch(() => null)
      .finally(() => { refreshing = null })
  }
  return refreshing
}

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
  if (error.response?.status === 401 && original && !original._retried && tokens.refresh()) {
    original._retried = true
    const access = await refreshAccess()
    if (access) {
      original.headers.Authorization = `Bearer ${access}`
      return api(original)
    }
    tokens.clear()
    window.dispatchEvent(new Event(SESSION_EXPIRED))
  }
  return Promise.reject(error)
})

// ═════ Helpers ═════

export type Page<T> = { count: number; next: string | null; previous: string | null; results: T[] }

/** GET a DRF list endpoint and return its rows, paginated or not. */
export async function getList<T>(url: string, params?: Record<string, unknown>): Promise<T[]> {
  const { data } = await api.get<Page<T> | T[]>(url, { params })
  return Array.isArray(data) ? data : data.results
}

/** Turn an axios/DRF error into one human-readable line. */
export function apiError(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!axios.isAxiosError(err)) return fallback
  const res = err.response
  if (!res) return 'Cannot reach the server. Is the backend running?'
  const data = res.data as unknown
  // A message the server chose (e.g. "We couldn't send the SMS…") beats the generic 5xx text
  const detail = data && typeof data === 'object' ? (data as Record<string, unknown>).detail : undefined
  if (typeof detail === 'string') return detail
  if (res.status >= 500) return 'Server error — check that the backend services are running.'
  if (data && typeof data === 'object') {
    const d = data as Record<string, unknown>
    // DRF field errors: { field: ["message", …] } / { non_field_errors: [...] }
    const first = Object.values(d).flat()[0]
    if (typeof first === 'string') return first
  }
  return fallback
}
