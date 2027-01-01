import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { Input, PasswordInput, SubmitButton, Alert, Divider } from '@/components/auth/AuthFields'
import OAuthButtons from '@/components/auth/OAuthButtons'
import OtpSignIn from '@/components/auth/OtpSignIn'
import { useAuth } from '@/hooks/useAuth'

type Mode = 'password' | 'otp'

export default function Login() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const { login } = useAuth()
  const [mode, setMode] = useState<Mode>('password')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const signedIn = (requiresMfa?: boolean) => {
    if (requiresMfa) nav('/auth/mfa')
    else nav(params.get('next') || '/platform')
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await login(identifier, password)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    signedIn(res.requiresMfa)
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your SudoOps AI account"
      footer={
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/auth/signup" className="font-semibold" style={{ color: '#6366f1' }}>Sign up</Link>
        </p>
      }>
      {error && <Alert kind="error">{error}</Alert>}
      <OAuthButtons />
      <Divider>or continue with</Divider>

      {/* Password ↔ mobile OTP */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl mb-5"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
        {(['password', 'otp'] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setError('') }}
            className="px-2 py-2.5 rounded-lg text-xs font-semibold transition-all"
            style={mode === m
              ? { background: 'var(--surface)', color: 'var(--text-primary)', boxShadow: '0 1px 3px rgba(0,0,0,.08)' }
              : { color: 'var(--text-muted)' }}>
            {m === 'password' ? 'Email / mobile' : 'Sign in with OTP'}
          </button>
        ))}
      </div>

      {mode === 'otp' ? <OtpSignIn onSignedIn={signedIn}/> : (
      <form onSubmit={submit}>
        <Input label="Email / mobile" type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username" placeholder="you@company.com or +91 XXXXXXXXXX"/>
        <PasswordInput label="Password" value={password} onChange={setPassword} autoComplete="current-password"/>
        <div className="flex items-center justify-between gap-3 mb-5 text-xs">
          <label className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <input type="checkbox" className="rounded"/> Remember me
          </label>
          <Link to="/auth/forgot" className="font-semibold" style={{ color: '#6366f1' }}>Forgot password?</Link>
        </div>
        <SubmitButton loading={loading}>Sign in</SubmitButton>
        <div className="text-center text-xs mt-4" style={{ color: 'var(--text-muted)' }}>
          Locked out? <Link to="/auth/recovery" style={{ color: '#6366f1' }}>Recover your account</Link>
        </div>
      </form>
      )}
    </AuthLayout>
  )
}
