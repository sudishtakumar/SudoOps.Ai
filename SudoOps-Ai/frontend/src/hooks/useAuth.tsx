import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { api, apiError, getList, tokens, SESSION_EXPIRED } from '@/lib/api'
import { startOAuth, OAuthError, type Provider } from '@/lib/oauth'

/* ═════════════════════════════════════════════
   AUTH — backed by the Django BFF (/api/v1/auth).
   JWT access/refresh tokens live in localStorage
   (see lib/api.ts); the MFA challenge for a
   pending sign-in lives in sessionStorage.
   ═════════════════════════════════════════════ */

export type User = {
  id: string
  name: string
  email: string
  phone: string | null
  avatar: string
  mfaEnabled: boolean
  emailVerified: boolean
  phoneVerified: boolean
  provider: 'password' | 'google' | 'github' | 'microsoft'
  createdAt: string
}

export type Session = {
  id: string
  userAgent: string
  ip: string
  device: string
  createdAt: string
  lastActive: string
  current: boolean
}

type Result = { ok: boolean; error?: string }

export type OtpTarget = { phone: string } | { email: string }

type AuthCtx = {
  user: User | null
  loading: boolean
  isAuthenticated: boolean

  signUp: (email: string, password: string, name: string, phone?: string) => Promise<Result & { needsVerification?: boolean }>
  /** `identifier` is an email address or a mobile number */
  login: (identifier: string, password: string) => Promise<Result & { requiresMfa?: boolean }>
  /** Sign-in code by SMS (`{ phone: '+91…' }`) or by email (`{ email }`) */
  requestOtp: (target: OtpTarget) => Promise<Result & { devCode?: string; resendIn?: number }>
  verifyOtp: (target: OtpTarget, code: string) => Promise<Result & { requiresMfa?: boolean }>
  verifyMfa: (code: string) => Promise<Result>
  logout: () => Promise<void>
  logoutSession: (sessionId: string) => Promise<void>
  logoutAllOthers: () => Promise<void>

  requestPasswordReset: (email: string) => Promise<Result & { token?: string }>
  resetPassword: (token: string, newPassword: string) => Promise<Result>

  requestEmailVerification: () => Promise<Result & { token?: string }>
  verifyEmail: (token: string) => Promise<Result>

  /** Redirects to the provider; resolves only if it can't (e.g. not configured) */
  oauthLogin: (provider: Provider, next?: string) => Promise<Result>
  /** Finish sign-in on the callback page with the provider's authorization code */
  completeOAuth: (provider: Provider, code: string) => Promise<Result & { requiresMfa?: boolean }>

  enableMfa: () => Promise<Result & { secret: string; otpauthUrl: string; recoveryCodes: string[] }>
  confirmMfa: (code: string) => Promise<Result>
  disableMfa: (code: string) => Promise<Result>

  sessions: Session[]

  requestAccountRecovery: (email: string) => Promise<Result & { recoveryToken?: string }>
  recoverAccount: (recoveryToken: string, code: string, newPassword: string) => Promise<Result>
}

const Ctx = createContext<AuthCtx | null>(null)

// ═════ API shapes ═════

type ApiUser = {
  id: string; email: string; phone: string | null; name: string; avatar: string
  email_verified: boolean; phone_verified: boolean; mfa_enabled: boolean
  provider: User['provider']; created_at: string
}

type ApiSession = {
  id: string; user_agent: string; ip: string | null; device: string
  created_at: string; last_active: string; current: boolean
}

type TokenResponse = { access: string; refresh: string; user: ApiUser }
type SignInResponse = TokenResponse | { mfa_required: true; mfa_challenge: string }

const MFA_CHALLENGE_KEY = 'sudoops-mfa-challenge'

// Keys written by the old client-side mock auth — cleared so stale
// mock users/password hashes don't linger in the browser.
const LEGACY_KEYS = [
  'sudoops-auth-users', 'sudoops-auth-session', 'sudoops-auth-sessions', 'sudoops-auth-pending-mfa',
  'sudoops-auth-verify-tokens', 'sudoops-auth-reset-tokens', 'sudoops-auth-recovery-tokens',
]

const avatarFor = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('') || 'U'

const toUser = (u: ApiUser): User => ({
  id: u.id,
  name: u.name || u.email,
  email: u.email,
  phone: u.phone,
  avatar: u.avatar || avatarFor(u.name || u.email),
  mfaEnabled: u.mfa_enabled,
  emailVerified: u.email_verified,
  phoneVerified: u.phone_verified,
  provider: u.provider,
  createdAt: u.created_at,
})

const toSession = (s: ApiSession): Session => ({
  id: s.id,
  userAgent: s.user_agent,
  ip: s.ip ?? '—',
  device: s.device,
  createdAt: s.created_at,
  lastActive: s.last_active,
  current: s.current,
})

// ═════ Provider ═════

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessions, setSessions] = useState<Session[]>([])

  const clearLocal = () => {
    tokens.clear()
    sessionStorage.removeItem(MFA_CHALLENGE_KEY)
    setUser(null)
    setSessions([])
  }

  const loadSessions = async () => {
    try {
      const rows = await getList<ApiSession>('/auth/sessions/', { current_jti: tokens.sessionJti() ?? '' })
      setSessions(rows.map(toSession))
    } catch { /* non-fatal — the account page just shows no sessions */ }
  }

  const startSession = (data: TokenResponse) => {
    tokens.startSession(data.access, data.refresh)
    setUser(toUser(data.user))
    loadSessions()
  }

  const refreshUser = async () => {
    const { data } = await api.get<ApiUser>('/auth/me')
    setUser(toUser(data))
  }

  // Bootstrap: resume the session if we still hold a refresh token
  useEffect(() => {
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k))
    const onExpired = () => { setUser(null); setSessions([]) }
    window.addEventListener(SESSION_EXPIRED, onExpired)

    if (tokens.refresh()) {
      // An invalid refresh token is cleared by the api interceptor
      refreshUser()
        .then(loadSessions)
        .catch(() => {})
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired)
  }, [])

  // ═════ Sign up ═════
  const signUp: AuthCtx['signUp'] = async (email, password, name, phone) => {
    tokens.clear()
    try {
      const { data } = await api.post<TokenResponse>('/auth/signup', { email, password, name, phone })
      startSession(data)
      return { ok: true, needsVerification: !data.user.email_verified }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  // ═════ Login (email or mobile + password, or mobile OTP) ═════
  // Both sign-in paths either issue tokens or hand back an MFA challenge
  const finishSignIn = (data: SignInResponse) => {
    if ('mfa_required' in data) {
      sessionStorage.setItem(MFA_CHALLENGE_KEY, data.mfa_challenge)
      return { ok: true, requiresMfa: true }
    }
    startSession(data)
    return { ok: true }
  }

  const login: AuthCtx['login'] = async (identifier, password) => {
    tokens.clear()
    try {
      const { data } = await api.post<SignInResponse>('/auth/login', { identifier, password })
      return finishSignIn(data)
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const requestOtp: AuthCtx['requestOtp'] = async (target) => {
    tokens.clear()
    try {
      const { data } = await api.post<{ resend_in: number; dev_code?: string }>('/auth/otp/request', target)
      return { ok: true, devCode: data.dev_code, resendIn: data.resend_in }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const verifyOtp: AuthCtx['verifyOtp'] = async (target, code) => {
    try {
      const { data } = await api.post<SignInResponse>('/auth/otp/verify', { ...target, code })
      return finishSignIn(data)
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const verifyMfa: AuthCtx['verifyMfa'] = async (code) => {
    const challenge = sessionStorage.getItem(MFA_CHALLENGE_KEY)
    if (!challenge) return { ok: false, error: 'No pending sign-in. Please log in again.' }
    try {
      const { data } = await api.post<TokenResponse>('/auth/mfa/verify', { mfa_challenge: challenge, code })
      sessionStorage.removeItem(MFA_CHALLENGE_KEY)
      startSession(data)
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  // ═════ Logout ═════
  const logout: AuthCtx['logout'] = async () => {
    const refresh = tokens.refresh()
    try {
      if (refresh) await api.post('/auth/logout', { refresh })
    } catch { /* sign out locally even if the server call fails */ }
    clearLocal()
  }

  const logoutSession: AuthCtx['logoutSession'] = async (sessionId) => {
    try { await api.delete(`/auth/sessions/${sessionId}/revoke/`) } catch { /* list refresh shows the truth */ }
    await loadSessions()
  }

  const logoutAllOthers: AuthCtx['logoutAllOthers'] = async () => {
    try {
      await api.post('/auth/sessions/revoke_others/', { current_refresh_jti: tokens.sessionJti() })
    } catch { /* list refresh shows the truth */ }
    await loadSessions()
  }

  // ═════ Password reset ═════
  const requestPasswordReset: AuthCtx['requestPasswordReset'] = async (email) => {
    try {
      await api.post('/auth/password/reset/request', { email })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const resetPassword: AuthCtx['resetPassword'] = async (token, newPassword) => {
    try {
      await api.post('/auth/password/reset/confirm', { token, new_password: newPassword })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  // ═════ Email verification ═════
  const requestEmailVerification: AuthCtx['requestEmailVerification'] = async () => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    try {
      await api.post('/auth/email/resend')
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const verifyEmail: AuthCtx['verifyEmail'] = async (token) => {
    try {
      await api.post('/auth/email/verify', { token })
      if (tokens.refresh()) await refreshUser().catch(() => {})
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  // ═════ OAuth (Google / GitHub / Microsoft — see lib/oauth.ts) ═════
  const oauthLogin: AuthCtx['oauthLogin'] = async (provider, next) => {
    try {
      await startOAuth(provider, next)
      return { ok: true }   // the browser is now leaving for the provider
    } catch (e) {
      return { ok: false, error: e instanceof OAuthError ? e.message : apiError(e) }
    }
  }

  const completeOAuth: AuthCtx['completeOAuth'] = async (provider, code) => {
    tokens.clear()
    try {
      const { data } = await api.post<SignInResponse>('/auth/oauth', { provider, code })
      return finishSignIn(data)
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  // ═════ MFA setup ═════
  const enableMfa: AuthCtx['enableMfa'] = async () => {
    try {
      const { data } = await api.post<{ secret: string; otpauth_url: string; recovery_codes: string[] }>('/auth/mfa/setup')
      return { ok: true, secret: data.secret, otpauthUrl: data.otpauth_url, recoveryCodes: data.recovery_codes }
    } catch (e) {
      return { ok: false, error: apiError(e), secret: '', otpauthUrl: '', recoveryCodes: [] }
    }
  }

  const confirmMfa: AuthCtx['confirmMfa'] = async (code) => {
    try {
      await api.post('/auth/mfa/confirm', { code })
      if (user) setUser({ ...user, mfaEnabled: true })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const disableMfa: AuthCtx['disableMfa'] = async (code) => {
    if (!/^\d{6}$/.test(code)) return { ok: false, error: 'Enter your current 6-digit code.' }
    try {
      await api.post('/auth/mfa/disable', { code })
      if (user) setUser({ ...user, mfaEnabled: false })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  // ═════ Account recovery (locked out) ═════
  const requestAccountRecovery: AuthCtx['requestAccountRecovery'] = async (email) => {
    try {
      const { data } = await api.post<{ recovery_token: string }>('/auth/recovery/request', { email })
      return { ok: true, recoveryToken: data.recovery_token }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const recoverAccount: AuthCtx['recoverAccount'] = async (recoveryToken, code, newPassword) => {
    try {
      await api.post('/auth/recovery/confirm', { recovery_token: recoveryToken, code, new_password: newPassword })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: apiError(e) }
    }
  }

  const value: AuthCtx = {
    user, loading, isAuthenticated: !!user,
    signUp, login, requestOtp, verifyOtp, verifyMfa, logout, logoutSession, logoutAllOthers,
    requestPasswordReset, resetPassword,
    requestEmailVerification, verifyEmail,
    oauthLogin, completeOAuth,
    enableMfa, confirmMfa, disableMfa,
    sessions,
    requestAccountRecovery, recoverAccount,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

/** Where "Get Started" buttons go: sign-up for visitors, the dashboard once signed in. */
export function useGetStartedPath() {
  return useAuth().isAuthenticated ? '/platform' : '/auth/signup'
}
