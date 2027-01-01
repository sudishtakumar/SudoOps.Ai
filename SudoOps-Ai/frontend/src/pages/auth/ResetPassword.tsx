import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '@/components/auth/AuthLayout'
import { PasswordInput, SubmitButton, Alert } from '@/components/auth/AuthFields'
import { useAuth } from '@/hooks/useAuth'

export default function ResetPassword() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const { resetPassword } = useAuth()
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (pw !== confirm) return setError('Passwords do not match.')
    if (!token) return setError('Missing reset token. Request a new link.')
    setLoading(true)
    const res = await resetPassword(token, pw)
    setLoading(false)
    if (!res.ok) return setError(res.error!)
    setDone(true)
    setTimeout(() => nav('/auth/login'), 1500)
  }

  return (
    <AuthLayout title={done ? 'Password reset!' : 'Reset your password'}
      subtitle={done ? 'Redirecting you to sign in…' : 'Choose a strong new password to secure your account.'}
      footer={!done && (
        <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
          <Link to="/auth/login" className="font-semibold" style={{ color: '#6366f1' }}>Back to sign in</Link>
        </p>
      )}>
      {done ? (
        <Alert kind="success">✓ Your password has been reset successfully.</Alert>
      ) : (
        <form onSubmit={submit}>
          {error && <Alert kind="error">{error}</Alert>}
          <PasswordInput label="New password" value={pw} onChange={setPw} autoComplete="new-password"/>
          <PasswordInput label="Confirm password" value={confirm} onChange={setConfirm} autoComplete="new-password"/>
          <SubmitButton loading={loading}>Reset password</SubmitButton>
        </form>
      )}
    </AuthLayout>
  )
}
