import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { Input, SubmitButton, Alert } from '@/components/auth/AuthFields'
import { useAuth } from '@/hooks/useAuth'
import { MailCheck } from 'lucide-react'

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const res = await requestPasswordReset(email)
    setLoading(false)
    if (res.ok) {
      setSent(true)
      if (res.token) setToken(res.token)
    }
  }

  return (
    <AuthLayout title={sent ? 'Check your email' : 'Forgot password?'}
      subtitle={sent ? "We've sent a reset link to your inbox." : "Enter your email and we'll send you a reset link."}
      footer={
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          Remember it? <Link to="/auth/login" className="font-semibold" style={{ color: '#6366f1' }}>Sign in</Link>
        </p>
      }>
      {sent ? (
        <>
          <div className="text-center py-6">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'rgba(16,185,129,.12)', border: '1px solid rgba(16,185,129,.25)' }}>
              <MailCheck size={26} style={{ color: '#10b981' }}/>
            </div>
            <p className="text-sm mb-4 break-words" style={{ color: 'var(--text-secondary)' }}>
              If <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{email}</span> is registered,
              you'll receive a reset link shortly.
            </p>
          </div>
          {token && (
            <Alert kind="info">
              <span className="block mb-1 font-semibold">Demo mode — click the reset link below:</span>
              <Link to={`/auth/reset?token=${token}`} className="underline break-all">
                /auth/reset?token={token.slice(0, 20)}…
              </Link>
            </Alert>
          )}
        </>
      ) : (
        <form onSubmit={submit}>
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            required autoComplete="email" placeholder="you@company.com"/>
          <SubmitButton loading={loading}>Send reset link</SubmitButton>
        </form>
      )}
    </AuthLayout>
  )
}
