import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { Input, PasswordInput, PhoneInput, SubmitButton, Alert, Divider } from '@/components/auth/AuthFields'
import OAuthButtons from '@/components/auth/OAuthButtons'
import { useAuth } from '@/hooks/useAuth'

function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string; color: string } {
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  const labels = ['Very weak', 'Weak', 'Okay', 'Good', 'Strong']
  const colors = ['#ef4444', '#f97316', '#f59e0b', '#22c55e', '#10b981']
  return { score: s as 0 | 1 | 2 | 3 | 4, label: labels[s], color: colors[s] }
}

export default function SignUp() {
  const nav = useNavigate()
  const { signUp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')   // the 10 digits — +91 is fixed
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const s = passwordStrength(password)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signUp(email, password, name, phone && `+91${phone}`)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    nav('/auth/verify-email')
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start shipping 10x faster with agentic engineering"
      footer={
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/auth/login" className="font-semibold" style={{ color: '#6366f1' }}>Sign in</Link>
        </p>
      }>
      {error && <Alert kind="error">{error}</Alert>}
      <OAuthButtons />
      <Divider>or with email</Divider>
      <form onSubmit={submit}>
        <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="username"/>
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@company.com"/>
        <PhoneInput label="Mobile number — sign in with OTP" value={phone} onChange={setPhone}/>
        <PasswordInput label="Password" value={password} onChange={setPassword} autoComplete="new-password"/>
        {password && (
          <div className="mb-5 -mt-2">
            <div className="flex gap-1 mb-1.5">
              {[0,1,2,3].map((i) => (
                <div key={i} className="flex-1 h-1 rounded-full transition-colors"
                  style={{ background: i < s.score ? s.color : 'var(--border)' }}/>
              ))}
            </div>
            <p className="text-[11px]" style={{ color: s.color }}>Password strength: {s.label}</p>
          </div>
        )}
        <p className="text-[11px] mb-5" style={{ color: 'var(--text-muted)' }}>
          By signing up you agree to our <a href="#" style={{ color: '#6366f1' }}>Terms</a> and{' '}
          <a href="#" style={{ color: '#6366f1' }}>Privacy Policy</a>.
        </p>
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>
    </AuthLayout>
  )
}
