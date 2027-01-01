"""Authorization-code OAuth for Google, GitHub and Microsoft (server-side code exchange)."""
from urllib.parse import urlencode

import requests
from django.conf import settings

TIMEOUT = 15


class OAuthFailed(Exception):
    """Message is safe to show to the user."""


def _cfg(provider):
    cfg = settings.OAUTH_PROVIDERS.get(provider) or {}
    return cfg if cfg.get("client_id") and cfg.get("client_secret") else None


def redirect_uri(provider):
    return f"{settings.FRONTEND_URL.rstrip('/')}/auth/oauth/{provider}/callback"


def authorize_url(provider):
    cfg = _cfg(provider)
    if not cfg:
        return None
    common = {"client_id": cfg["client_id"], "redirect_uri": redirect_uri(provider)}
    if provider == "google":
        return "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode(
            {**common, "response_type": "code", "scope": "openid email profile", "prompt": "select_account"})
    if provider == "github":
        return "https://github.com/login/oauth/authorize?" + urlencode({**common, "scope": "read:user user:email"})
    if provider == "microsoft":
        tenant = cfg.get("tenant") or "common"
        return f"https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize?" + urlencode(
            {**common, "response_type": "code", "response_mode": "query", "scope": "openid email profile User.Read"})
    return None


def config():
    return {p: ({"authorize_url": url} if (url := authorize_url(p)) else None) for p in ("google", "github", "microsoft")}


def _json(resp, what):
    try:
        data = resp.json()
    except ValueError:
        data = {}
    if not resp.ok or data.get("error"):
        raise OAuthFailed(f"Sign-in failed while {what}. Please try again.")
    return data


def fetch_identity(provider, code):
    """Swap the authorization code for the provider's profile → (provider_user_id, email, name, email_verified)."""
    cfg = _cfg(provider)
    if not cfg:
        raise OAuthFailed(f"{provider.title()} sign-in isn't configured on the server.")
    if not code:
        raise OAuthFailed("Missing authorization code.")
    base = {"client_id": cfg["client_id"], "client_secret": cfg["client_secret"],
            "code": code, "redirect_uri": redirect_uri(provider)}

    if provider == "google":
        tok = _json(requests.post("https://oauth2.googleapis.com/token",
                                  data={**base, "grant_type": "authorization_code"}, timeout=TIMEOUT), "exchanging the code")
        info = _json(requests.get("https://openidconnect.googleapis.com/v1/userinfo",
                                  headers={"Authorization": f"Bearer {tok['access_token']}"}, timeout=TIMEOUT), "reading your profile")
        return str(info["sub"]), info.get("email", ""), info.get("name", ""), bool(info.get("email_verified"))

    if provider == "github":
        tok = _json(requests.post("https://github.com/login/oauth/access_token", data=base,
                                  headers={"Accept": "application/json"}, timeout=TIMEOUT), "exchanging the code")
        auth = {"Authorization": f"Bearer {tok['access_token']}", "Accept": "application/vnd.github+json"}
        info = _json(requests.get("https://api.github.com/user", headers=auth, timeout=TIMEOUT), "reading your profile")
        emails = requests.get("https://api.github.com/user/emails", headers=auth, timeout=TIMEOUT)
        primary = next((e for e in (emails.json() if emails.ok else []) if e.get("primary") and e.get("verified")), None)
        email = primary["email"] if primary else (info.get("email") or "")
        return str(info["id"]), email, info.get("name") or info.get("login", ""), bool(primary)

    if provider == "microsoft":
        tenant = cfg.get("tenant") or "common"
        tok = _json(requests.post(f"https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token",
                                  data={**base, "grant_type": "authorization_code", "scope": "openid email profile User.Read"},
                                  timeout=TIMEOUT), "exchanging the code")
        info = _json(requests.get("https://graph.microsoft.com/v1.0/me",
                                  headers={"Authorization": f"Bearer {tok['access_token']}"}, timeout=TIMEOUT), "reading your profile")
        email = info.get("mail") or info.get("userPrincipalName") or ""
        return str(info["id"]), email, info.get("displayName", ""), bool(email)

    raise OAuthFailed("Unknown sign-in provider.")
