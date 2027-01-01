import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Alert } from '@/components/auth/AuthFields'
import { preloadOAuth } from '@/lib/oauth'

const providers = [
  {
    key: 'google' as const, label: 'Google',
    icon: (
      <svg width="16" height="16" viewBox="0 0 48 48">
        <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/>
        <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/>
        <path fill="#FBBC05" d="M11.69 28.18c-.44-1.32-.69-2.73-.69-4.18s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z"/>
        <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z"/>
      </svg>
    ),
  },
  {
    key: 'github' as const, label: 'GitHub',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2c-3.34.72-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.77-1.34-1.77-1.09-.74.08-.72.08-.72 1.21.08 1.85 1.24 1.85 1.24 1.07 1.85 2.82 1.31 3.5 1 .1-.78.42-1.32.77-1.62-2.67-.3-5.48-1.33-5.48-5.93 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.31 1.23a11.5 11.5 0 0 1 6.02 0c2.3-1.55 3.3-1.23 3.3-1.23.67 1.65.25 2.87.13 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.82 1.1.82 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3"/>
      </svg>
    ),
  },
  {
    key: 'microsoft' as const, label: 'Microsoft',
    icon: (
      <svg width="16" height="16" viewBox="0 0 23 23">
        <rect x="1" y="1" width="10" height="10" fill="#F25022"/>
        <rect x="12" y="1" width="10" height="10" fill="#7FBA00"/>
        <rect x="1" y="12" width="10" height="10" fill="#00A4EF"/>
        <rect x="12" y="12" width="10" height="10" fill="#FFB900"/>
      </svg>
    ),
  },
]

export default function OAuthButtons() {
  const { oauthLogin } = useAuth()
  const [params] = useSearchParams()
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(preloadOAuth, [])

  // On success the browser leaves for the provider, so the spinner just stays up
  const handle = async (p: 'google' | 'github' | 'microsoft') => {
    setError('')
    setLoading(p)
    const res = await oauthLogin(p, params.get('next') || undefined)
    if (!res.ok) {
      setLoading(null)
      setError(res.error!)
    }
  }

  return (
    <>
    {error && <Alert kind="error">{error}</Alert>}
    <div className="grid grid-cols-3 gap-2">
      {providers.map((p) => (
        <button key={p.key} onClick={() => handle(p.key)} disabled={!!loading}
          aria-label={`Continue with ${p.label}`} title={`Continue with ${p.label}`}
          className="flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            color: 'var(--text-primary)',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(99,102,241,0.4)')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)')}>
          {loading === p.key ? '…' : p.icon}
          <span className="hidden sm:inline">{p.label}</span>
        </button>
      ))}
    </div>
    </>
  )
}
