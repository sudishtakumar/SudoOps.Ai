import { api } from '@/lib/api'

/* ═════════════════════════════════════════════
   OAUTH — standard authorization-code sign-in
   for Google, GitHub and Microsoft.
   1. GET /auth/oauth/config → consent URL for each
      provider configured in .env (null = not set up)
   2. Redirect there with a random `state` kept in
      sessionStorage (CSRF protection)
   3. Provider returns to /auth/oauth/:provider/callback
   4. POST /auth/oauth {provider, code} — the backend
      swaps the code using the client secret.
   ═════════════════════════════════════════════ */

export type Provider = 'google' | 'github' | 'microsoft'
export const PROVIDER_LABEL: Record<Provider, string> = { google: 'Google', github: 'GitHub', microsoft: 'Microsoft' }
type OAuthConfig = Record<Provider, { authorize_url: string } | null>

/** An error whose message is safe to show the user as-is. */
export class OAuthError extends Error {}

const PENDING_KEY = 'sudoops-oauth-pending'

let config: Promise<OAuthConfig> | null = null
export const getOAuthConfig = () => {
  if (!config) {
    config = api.get<OAuthConfig>('/auth/oauth/config').then((r) => r.data)
    config.catch(() => { config = null })   // retry on the next call
  }
  return config
}

/** Fetch the config early so the button click redirects instantly. */
export const preloadOAuth = () => { getOAuthConfig().catch(() => {}) }

/** Send the browser to the provider's consent screen. */
export async function startOAuth(provider: Provider, next = '/platform') {
  const entry = (await getOAuthConfig())[provider]
  if (!entry) throw new OAuthError(`${PROVIDER_LABEL[provider]} sign-in isn't configured yet. Use email/mobile and password.`)
  const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ provider, state, next }))
  window.location.assign(`${entry.authorize_url}&state=${state}`)
}

/** Check the callback's `state` against the one we stored; returns where to go after sign-in. */
export function consumeOAuthState(provider: string, state: string | null): string {
  const raw = sessionStorage.getItem(PENDING_KEY)
  sessionStorage.removeItem(PENDING_KEY)
  let pending: { provider: string; state: string; next: string } | null = null
  try { pending = raw ? JSON.parse(raw) : null } catch { /* treated as missing */ }
  if (!pending || pending.provider !== provider || !state || pending.state !== state) {
    throw new OAuthError('This sign-in link is invalid or has expired. Please try again.')
  }
  return pending.next
}
