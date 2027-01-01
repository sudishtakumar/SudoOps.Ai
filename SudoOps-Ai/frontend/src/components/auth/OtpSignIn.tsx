import { useEffect, useState } from 'react'
import { Input, PhoneInput, SubmitButton, Alert } from '@/components/auth/AuthFields'
import { useAuth, type OtpTarget } from '@/hooks/useAuth'

/* ═════════════════════════════════════════════
   OTP SIGN-IN — mobile number (SMS) or email →
   6-digit code → signed in (or on to MFA if the
   account has it).
   ═════════════════════════════════════════════ */

type Channel = 'phone' | 'email'

export default function OtpSignIn({ onSignedIn }: { onSignedIn: (requiresMfa: boolean) => void }) {
  const { requestOtp, verifyOtp } = useAuth()
  const [channel, setChannel] = useState<Channel>('phone')
  const [phone, setPhone] = useState('')   // the 10 digits — +91 is fixed
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [devCode, setDevCode] = useState('')
  const [resendIn, setResendIn] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const target: OtpTarget = channel === 'phone' ? { phone: `+91${phone}` } : { email: email.trim() }
  const sentTo = channel === 'phone' ? `+91 ${phone}` : email.trim()

  // Countdown until the code can be resent
  useEffect(() => {
    if (resendIn <= 0) return
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [resendIn])

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError('')
    setLoading(true)
    const res = await requestOtp(target)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    setSent(true)
    setCode('')
    setDevCode(res.devCode ?? '')
    setResendIn(res.resendIn ?? 30)
  }

  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await verifyOtp(target, code)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    onSignedIn(!!res.requiresMfa)
  }

  if (!sent) {
    return (
      <form onSubmit={send}>
        {error && <Alert kind="error">{error}</Alert>}
        {/* Where the code goes: an SMS to a mobile number, or an email */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Send the code to</span>
          {(['phone', 'email'] as const).map((c) => (
            <button key={c} type="button" aria-pressed={channel === c}
              onClick={() => { setChannel(c); setError('') }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                channel === c ? 'text-indigo-600 dark:text-indigo-300' : ''}`}
              style={channel === c
                ? { background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.35)' }
                : { color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
              {c === 'phone' ? 'Mobile' : 'Email'}
            </button>
          ))}
        </div>
        {channel === 'phone'
          ? <PhoneInput label="Mobile number" value={phone} onChange={setPhone} required/>
          : <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              required autoComplete="email" placeholder="you@gmail.com"/>}
        <SubmitButton loading={loading}>Send OTP</SubmitButton>
      </form>
    )
  }

  return (
    <form onSubmit={verify}>
      {error && <Alert kind="error">{error}</Alert>}
      <Alert kind="info">
        {devCode ? (
          // Only in dev, while SMS / email sending isn't connected — nothing was actually sent
          <>
            <span className="font-semibold">Not sent</span> — {channel === 'phone' ? 'SMS' : 'email'} isn't
            connected yet, so the code is shown here instead.
            <span className="block mt-1 font-mono font-bold">Dev mode code: {devCode}</span>
          </>
        ) : (
          <>If <span className="font-semibold">{sentTo}</span> is registered, we've sent it a 6-digit code. It expires in 5 minutes.</>
        )}
      </Alert>
      <Input label="6-digit code" inputMode="numeric" value={code} autoFocus
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        required autoComplete="one-time-code" placeholder="123456"/>
      <SubmitButton loading={loading}>Verify &amp; sign in</SubmitButton>
      <div className="flex items-center justify-between gap-3 text-xs mt-2">
        <button type="button" onClick={() => { setSent(false); setError('') }} className="py-2" style={{ color: 'var(--text-secondary)' }}>
          {channel === 'phone' ? 'Change number' : 'Change email'}
        </button>
        <button type="button" onClick={() => send()} disabled={resendIn > 0 || loading}
          className="py-2 font-semibold disabled:opacity-50" style={{ color: '#6366f1' }}>
          {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
        </button>
      </div>
    </form>
  )
}
