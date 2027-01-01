import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { SubmitButton, Alert } from '@/components/auth/AuthFields'
import { useAuth } from '@/hooks/useAuth'
import { ShieldCheck } from 'lucide-react'

export default function Mfa() {
  const nav = useNavigate()
  const { verifyMfa } = useAuth()
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const [useRecovery, setUseRecovery] = useState(false)
  const [recoveryCode, setRecoveryCode] = useState('')

  const handleDigit = (i: number, val: string) => {
    const v = val.replace(/\D/, '').slice(-1)
    const next = [...digits]; next[i] = v; setDigits(next)
    if (v && i < 5) refs.current[i + 1]?.focus()
  }

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const code = useRecovery ? recoveryCode.trim() : digits.join('')
    setLoading(true)
    const res = await verifyMfa(code)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    nav('/platform')
  }

  return (
    <AuthLayout title="Two-factor authentication" subtitle="Enter the 6-digit code from your authenticator app."
      footer={
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          <Link to="/auth/login" className="font-semibold" style={{ color: '#6366f1' }}>Cancel</Link>
        </p>
      }>
      <div className="text-center mb-6">
        <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
          style={{ background: 'rgba(99,102,241,.12)', border: '1px solid rgba(99,102,241,.25)' }}>
          <ShieldCheck size={26} style={{ color: '#6366f1' }}/>
        </div>
      </div>
      <form onSubmit={submit}>
        {error && <Alert kind="error">{error}</Alert>}
        {useRecovery ? (
          <>
            <label className="block mb-4">
              <span className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Recovery code</span>
              <input value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())}
                placeholder="XXXXXXXXXX"
                className="w-full px-4 py-2.5 rounded-xl text-base sm:text-sm outline-none tracking-widest font-mono uppercase"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}/>
            </label>
          </>
        ) : (
          <div className="flex justify-center gap-2 mb-6">
            {digits.map((d, i) => (
              <input key={i} ref={(el) => (refs.current[i] = el)}
                inputMode="numeric" maxLength={1} value={d}
                onChange={(e) => handleDigit(i, e.target.value)}
                onKeyDown={(e) => handleKey(i, e)}
                className="w-11 h-14 rounded-xl text-center text-xl font-bold outline-none transition-all"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
                onFocus={(e) => (e.target.style.borderColor = 'rgba(99,102,241,0.5)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}/>
            ))}
          </div>
        )}
        <SubmitButton loading={loading}>Verify</SubmitButton>
        <div className="text-center mt-2">
          <button type="button" onClick={() => setUseRecovery(!useRecovery)}
            className="py-2 text-xs font-semibold" style={{ color: '#6366f1' }}>
            {useRecovery ? 'Use authenticator code' : 'Use a recovery code'}
          </button>
        </div>
        <p className="text-[11px] text-center mt-1" style={{ color: 'var(--text-muted)' }}>
          Demo: any 6-digit number works (e.g. <code>123456</code>)
        </p>
      </form>
    </AuthLayout>
  )
}
