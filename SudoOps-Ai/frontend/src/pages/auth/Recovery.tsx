import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { Input, PasswordInput, SubmitButton, Alert } from '@/components/auth/AuthFields'
import { useAuth } from '@/hooks/useAuth'
import { KeyRound } from 'lucide-react'

type Step = 'email' | 'verify'

export default function Recovery() {
  const nav = useNavigate()
  const { requestAccountRecovery, recoverAccount } = useAuth()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [code, setCode] = useState('')
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const askForCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await requestAccountRecovery(email)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    setToken(res.recoveryToken!)
    setStep('verify')
  }

  const complete = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await recoverAccount(token, code, pw)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    nav('/auth/login')
  }

  return (
    <AuthLayout title="Account recovery" subtitle="Locked out? Regain access to your account."
      footer={
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          <Link to="/auth/login" className="font-semibold" style={{ color: '#6366f1' }}>Back to sign in</Link>
        </p>
      }>
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl mx-auto mb-2 flex items-center justify-center"
          style={{ background: 'rgba(245,158,11,.12)', border: '1px solid rgba(245,158,11,.25)' }}>
          <KeyRound size={24} style={{ color: '#f59e0b' }}/>
        </div>
      </div>

      {step === 'email' ? (
        <form onSubmit={askForCode}>
          {error && <Alert kind="error">{error}</Alert>}
          <Input label="Account email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            required autoComplete="email" placeholder="you@company.com"/>
          <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
            We'll send a recovery code to a backup channel (email, phone, or a trusted contact).
          </p>
          <SubmitButton loading={loading}>Send recovery code</SubmitButton>
        </form>
      ) : (
        <form onSubmit={complete}>
          {error && <Alert kind="error">{error}</Alert>}
          <Alert kind="info">
            We sent a 6-digit code to your recovery channel.
          </Alert>
          <Input label="Recovery code" value={code} onChange={(e) => setCode(e.target.value)}
            required placeholder="123456" maxLength={6}/>
          <PasswordInput label="New password" value={pw} onChange={setPw} autoComplete="new-password"/>
          <SubmitButton loading={loading}>Recover account</SubmitButton>
          <p className="text-[11px] mt-3 text-center" style={{ color: 'var(--text-muted)' }}>
            This will disable MFA. Re-enable it after signing in.
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
