import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import {
  Shield, Monitor, Smartphone, Clock, MapPin,
  LogOut, Trash2, CheckCircle2, AlertCircle, Copy, Check,
} from 'lucide-react'

export default function Account() {
  const nav = useNavigate()
  const { user, sessions, logout, logoutSession, logoutAllOthers, enableMfa, confirmMfa, disableMfa, requestEmailVerification } = useAuth()
  const [mfaSecret, setMfaSecret] = useState<string | null>(null)
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const [confirmCode, setConfirmCode] = useState('')
  const [disableCode, setDisableCode] = useState('')
  const [devVerifyToken, setDevVerifyToken] = useState('')

  if (!user) {
    nav('/auth/login')
    return null
  }

  const setupMfa = async () => {
    const res = await enableMfa()
    if (res.ok) {
      setMfaSecret(res.secret)
      setRecoveryCodes(res.recoveryCodes)
    } else {
      alert(res.error)
    }
  }

  const finishMfa = async () => {
    const res = await confirmMfa(confirmCode)
    if (res.ok) setConfirmCode('')
    else alert(res.error)
  }

  const turnOffMfa = async () => {
    const res = await disableMfa(disableCode)
    if (res.ok) {
      setDisableCode('')
      setMfaSecret(null)
      setRecoveryCodes([])
    } else {
      alert(res.error)
    }
  }

  const resend = async () => {
    const r = await requestEmailVerification()
    if (r.token) setDevVerifyToken(r.token)
  }

  const copyCodes = () => {
    navigator.clipboard.writeText(recoveryCodes.join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="pt-[62px] min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">

        {/* Profile header — Sign out drops to its own full-width row on phones */}
        <div className="flex flex-wrap items-center gap-4 mb-8 sm:mb-10">
          <div className="w-16 h-16 flex-shrink-0 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg"
            style={{ background: 'linear-gradient(135deg,#6366f1,#06b6d4)' }}>
            {user.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold break-words" style={{ color: 'var(--text-primary)' }}>{user.name}</h1>
            <p className="text-sm break-words" style={{ color: 'var(--text-muted)' }}>
              {user.email}{user.phone && <> · {user.phone}{user.phoneVerified && <CheckCircle2 size={11} className="inline ml-1 align-baseline" style={{ color: '#10b981' }}/>}</>}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
              {user.emailVerified ? (
                <span className="flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap" style={{ color: '#10b981' }}>
                  <CheckCircle2 size={11}/> Email verified
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap" style={{ color: '#f59e0b' }}>
                  <AlertCircle size={11}/> Email not verified — <button onClick={resend} className="underline">resend</button>
                </span>
              )}
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>· Signed in via {user.provider}</span>
            </div>
            {devVerifyToken && (
              <div className="mt-2 text-xs p-2 rounded-lg" style={{ background: 'rgba(99,102,241,.08)', color: '#6366f1' }}>
                Demo: <a href={`/auth/verify-email?token=${devVerifyToken}`} className="underline">verify now</a>
              </div>
            )}
          </div>
          <button onClick={async () => { await logout(); nav('/') }}
            className="w-full sm:w-auto sm:ml-auto flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
            style={{ background: 'rgba(239,68,68,.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,.2)' }}>
            <LogOut size={14}/> Sign out
          </button>
        </div>

        {/* ═════ Security ═════ */}
        <section className="rounded-2xl p-4 sm:p-6 mb-6"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex items-center gap-2 mb-5">
            <Shield size={16} style={{ color: '#6366f1' }}/>
            <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Security</h2>
          </div>

          <div className="flex items-center justify-between gap-4 py-4"
            style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Two-factor authentication</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {user.mfaEnabled ? 'Extra layer of security is enabled.' : 'Protect your account with an authenticator app.'}
              </p>
            </div>
            <span className="text-xs font-bold flex-shrink-0" style={{ color: user.mfaEnabled ? '#10b981' : 'var(--text-muted)' }}>
              {user.mfaEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>

          {!user.mfaEnabled && !mfaSecret && (
            <div className="pt-4">
              <button onClick={setupMfa} className="btn-primary !py-2.5 sm:!py-2 !px-4 !text-xs">
                Enable MFA
              </button>
            </div>
          )}

          {mfaSecret && (
            <div className="mt-5 p-4 rounded-xl" style={{ background: 'rgba(99,102,241,.06)', border: '1px solid rgba(99,102,241,.2)' }}>
              <p className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {user.mfaEnabled ? 'MFA enabled ✓' : 'Finish setting up MFA'}
              </p>
              <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                Add this secret to your authenticator app:
              </p>
              <code className="block px-3 py-2 rounded-lg text-xs font-mono mb-4 break-all"
                style={{ background: 'var(--bg)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>
                {mfaSecret}
              </code>
              {!user.mfaEnabled && (
                <div className="flex flex-col sm:flex-row gap-2 sm:items-end mb-4">
                  <label className="flex-1">
                    <span className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Enter the 6-digit code from your app to confirm</span>
                    <input value={confirmCode} onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g,'').slice(0,6))}
                      className="w-full px-4 py-2 rounded-xl text-base sm:text-sm outline-none"
                      style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                      placeholder="123456"/>
                  </label>
                  <button onClick={finishMfa} className="btn-primary justify-center !py-2.5 sm:!py-2 !px-4 !text-xs">
                    Confirm
                  </button>
                </div>
              )}
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                Save these recovery codes somewhere safe:
              </p>
              <div className="grid grid-cols-2 gap-1 mb-3">
                {recoveryCodes.map((c) => (
                  <code key={c} className="text-xs font-mono px-2 py-1 rounded" style={{ background: 'var(--bg)', color: 'var(--text-secondary)' }}>
                    {c}
                  </code>
                ))}
              </div>
              <button onClick={copyCodes}
                className="py-1.5 text-xs font-semibold flex items-center gap-1.5"
                style={{ color: '#6366f1' }}>
                {copied ? <><Check size={12}/> Copied</> : <><Copy size={12}/> Copy all</>}
              </button>
            </div>
          )}

          {user.mfaEnabled && !mfaSecret && (
            <div className="pt-4 flex flex-col sm:flex-row gap-2 sm:items-end">
              <label className="flex-1">
                <span className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Enter current 6-digit code to disable</span>
                <input value={disableCode} onChange={(e) => setDisableCode(e.target.value.replace(/\D/g,'').slice(0,6))}
                  className="w-full px-4 py-2 rounded-xl text-base sm:text-sm outline-none"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                  placeholder="123456"/>
              </label>
              <button onClick={turnOffMfa}
                className="px-4 py-2.5 sm:py-2 rounded-xl text-xs font-semibold"
                style={{ background: 'rgba(239,68,68,.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,.25)' }}>
                Disable MFA
              </button>
            </div>
          )}
        </section>

        {/* ═════ Active sessions ═════ */}
        <section className="rounded-2xl p-4 sm:p-6"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 mb-4 sm:mb-5">
            <div className="flex items-center gap-2">
              <Monitor size={16} style={{ color: '#6366f1' }}/>
              <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>Active sessions</h2>
            </div>
            {sessions.filter(s => !s.current).length > 0 && (
              <button onClick={logoutAllOthers}
                className="py-2 text-xs font-semibold" style={{ color: '#ef4444' }}>
                Sign out of all other sessions
              </button>
            )}
          </div>
          {sessions.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: 'var(--text-muted)' }}>No active sessions.</p>
          ) : (
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl"
                  style={{ border: '1px solid var(--border)', background: s.current ? 'rgba(99,102,241,.05)' : 'transparent' }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(99,102,241,.12)', border: '1px solid rgba(99,102,241,.25)' }}>
                    {s.device === 'Mobile' ? <Smartphone size={16} style={{ color: '#6366f1' }}/> : <Monitor size={16} style={{ color: '#6366f1' }}/>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-semibold break-words min-w-0" style={{ color: 'var(--text-primary)' }}>
                        {s.device} · {s.userAgent.split(' ')[0]}
                      </p>
                      {s.current && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold"
                          style={{ background: 'rgba(16,185,129,.15)', color: '#10b981' }}>
                          THIS DEVICE
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      <span className="flex items-center gap-1 whitespace-nowrap"><MapPin size={10}/> {s.ip}</span>
                      <span className="flex items-center gap-1 whitespace-nowrap"><Clock size={10}/> {new Date(s.lastActive).toLocaleString()}</span>
                    </div>
                  </div>
                  {!s.current && (
                    <button onClick={() => logoutSession(s.id)}
                      className="flex-shrink-0 py-2 text-xs font-semibold flex items-center gap-1"
                      style={{ color: '#ef4444' }}>
                      <Trash2 size={11}/> Revoke
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
