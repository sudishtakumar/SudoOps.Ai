import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { Alert } from '@/components/auth/AuthFields'
import { useAuth } from '@/hooks/useAuth'
import { MailCheck, Loader2 } from 'lucide-react'

export default function VerifyEmail() {
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { user, requestEmailVerification, verifyEmail } = useAuth()
  const [state, setState] = useState<'idle' | 'verifying' | 'verified' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const [devToken, setDevToken] = useState('')
  const submittedToken = useRef<string | null>(null)

  // If a token is in the URL, verify it — once. Tokens are single-use, and React
  // StrictMode runs effects twice in dev, so a second call would fail and flip to error.
  useEffect(() => {
    const token = params.get('token')
    if (!token || submittedToken.current === token) return
    submittedToken.current = token
    ;(async () => {
      setState('verifying')
      const res = await verifyEmail(token)
      if (res.ok) { setState('verified'); setTimeout(() => nav('/platform'), 1500) }
      else { setState('error'); setMsg(res.error!) }
    })()
  }, [params])

  const resend = async () => {
    const r = await requestEmailVerification()
    if (r.token) setDevToken(r.token)
  }

  if (state === 'verifying') {
    return (
      <AuthLayout title="Verifying your email…" subtitle="One moment please.">
        <div className="flex justify-center py-8">
          <Loader2 size={32} className="animate-spin" style={{ color: '#6366f1' }}/>
        </div>
      </AuthLayout>
    )
  }

  if (state === 'verified') {
    return (
      <AuthLayout title="Email verified!" subtitle="Redirecting you to the platform…">
        <Alert kind="success">✓ Your email has been confirmed. Welcome aboard!</Alert>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Verify your email" subtitle={`We've sent a verification link${user ? ` to ${user.email}` : ''}.`}
      footer={
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          Wrong email? <Link to="/auth/login" className="font-semibold" style={{ color: '#6366f1' }}>Sign in with another account</Link>
        </p>
      }>
      {state === 'error' && <Alert kind="error">{msg}</Alert>}
      <div className="text-center py-6">
        <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
          style={{ background: 'rgba(99,102,241,.12)', border: '1px solid rgba(99,102,241,.25)' }}>
          <MailCheck size={26} style={{ color: '#6366f1' }}/>
        </div>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          Click the link in the email to activate your account. Didn't get it? Check your spam folder.
        </p>
        <button onClick={resend}
          className="py-2 text-sm font-semibold" style={{ color: '#6366f1' }}>
          Resend verification email
        </button>
      </div>
      {devToken && (
        <Alert kind="info">
          <span className="block mb-1 font-semibold">Demo mode — click to verify:</span>
          <Link to={`/auth/verify-email?token=${devToken}`} className="underline break-all">
            /auth/verify-email?token={devToken.slice(0, 20)}…
          </Link>
        </Alert>
      )}
    </AuthLayout>
  )
}
