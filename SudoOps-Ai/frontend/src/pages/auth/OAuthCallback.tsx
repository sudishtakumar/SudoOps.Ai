import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import { Alert } from '@/components/auth/AuthFields'
import { useAuth } from '@/hooks/useAuth'
import { consumeOAuthState, OAuthError, PROVIDER_LABEL, type Provider } from '@/lib/oauth'

/* ═════════════════════════════════════════════
   OAUTH CALLBACK — /auth/oauth/:provider/callback
   The provider redirects here with ?code&state
   (or ?error). Verify state, hand the code to the
   backend, then continue to the app or MFA.
   ═════════════════════════════════════════════ */

export default function OAuthCallback() {
  const { provider = '' } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { completeOAuth } = useAuth()
  const [error, setError] = useState('')
  const started = useRef(false)
  const label = PROVIDER_LABEL[provider as Provider] ?? 'Social'

  useEffect(() => {
    // Codes are single-use and StrictMode runs effects twice in dev — run once
    if (started.current) return
    started.current = true
    ;(async () => {
      try {
        const denied = params.get('error')
        if (denied) {
          throw new OAuthError(denied === 'access_denied'
            ? `You cancelled ${label} sign-in.`
            : params.get('error_description') || `${label} sign-in failed. Please try again.`)
        }
        const next = consumeOAuthState(provider, params.get('state'))
        const code = params.get('code')
        if (!code) throw new OAuthError(`${label} didn't return a sign-in code. Please try again.`)
        const res = await completeOAuth(provider as Provider, code)
        if (!res.ok) return setError(res.error!)
        nav(res.requiresMfa ? '/auth/mfa' : next, { replace: true })
      } catch (e) {
        setError(e instanceof OAuthError ? e.message : `${label} sign-in failed. Please try again.`)
      }
    })()
  }, [])

  return (
    <AuthLayout
      title={error ? `${label} sign-in didn't work` : `Signing you in with ${label}…`}
      subtitle={error ? 'No changes were made to your account.' : 'One moment please.'}>
      {error ? (
        <>
          <Alert kind="error">{error}</Alert>
          <Link to="/auth/login" className="btn-primary w-full justify-center">Back to sign in</Link>
        </>
      ) : (
        <div className="flex justify-center py-8">
          <Loader2 size={32} className="animate-spin" style={{ color: '#6366f1' }}/>
        </div>
      )}
    </AuthLayout>
  )
}
