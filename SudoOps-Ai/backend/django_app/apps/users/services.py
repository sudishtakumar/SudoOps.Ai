"""Auth building blocks: sessions + JWTs, MFA, one-time codes, outgoing mail/SMS."""
import hashlib
import hmac
import logging
import re
import secrets
from datetime import timedelta

import pyotp
import requests
from django.conf import settings
from django.contrib.auth.models import update_last_login
from django.core import signing
from django.core.cache import cache
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.common import client_ip, email_is_console, send_mail_safe

from .models import MFADevice, RecoveryCode, Session, User

log = logging.getLogger("sudoops.auth")

MFA_CHALLENGE_SALT = "sudoops.mfa-challenge"
MFA_CHALLENGE_MAX_AGE = 300  # seconds
OTP_TTL = 600                # a sign-in code is valid for 10 minutes
OTP_RESEND_SECONDS = 30
OTP_MAX_ATTEMPTS = 5


# ═════ Phone numbers ═════

def normalize_phone(raw):
    """'+91 98765-43210' / '9876543210' / '919876543210' → '+919876543210'. None if it can't be a number."""
    if not raw:
        return None
    raw = str(raw).strip()
    digits = re.sub(r"\D", "", raw)
    if raw.startswith("00"):
        digits = digits[2:]
    elif not raw.startswith("+") and len(digits) == 10:
        digits = "91" + digits  # bare 10-digit Indian mobile (the UI's +91 is fixed)
    if not 8 <= len(digits) <= 15:
        return None
    return "+" + digits


# ═════ Sessions + tokens ═════

def describe_device(user_agent):
    ua = (user_agent or "").lower()
    if "ipad" in ua or "tablet" in ua:
        return "Tablet"
    if "mobi" in ua or "iphone" in ua or "android" in ua:
        return "Mobile"
    return "Desktop"


def user_payload(user):
    from .serializers import UserSerializer
    return UserSerializer(user).data


def issue_tokens(user, request):
    """Create a Session row and a refresh/access pair bound to it via the `sid` claim."""
    session = Session.objects.create(
        user=user,
        refresh_jti="",
        user_agent=(request.META.get("HTTP_USER_AGENT") or "")[:256],
        ip=client_ip(request),
        device=describe_device(request.META.get("HTTP_USER_AGENT")),
    )
    refresh = RefreshToken.for_user(user)
    refresh["sid"] = str(session.id)
    session.refresh_jti = refresh["jti"]
    session.save(update_fields=["refresh_jti"])
    update_last_login(None, user)
    return {"access": str(refresh.access_token), "refresh": str(refresh), "user": user_payload(user)}


def sign_in_response(user, request):
    """Tokens — or an MFA challenge when the account has two-factor turned on."""
    if user.mfa_enabled:
        return {"mfa_required": True, "mfa_challenge": make_mfa_challenge(user)}
    return issue_tokens(user, request)


def revoke_sessions(user, keep_session_id=None):
    qs = Session.objects.filter(user=user, revoked=False)
    if keep_session_id:
        qs = qs.exclude(id=keep_session_id)
    return qs.update(revoked=True)


def session_id_from_token(token):
    try:
        return token.get("sid")
    except Exception:
        return None


# ═════ MFA ═════

def make_mfa_challenge(user):
    return signing.dumps({"uid": str(user.id), "n": secrets.token_hex(4)}, salt=MFA_CHALLENGE_SALT)


def read_mfa_challenge(challenge):
    try:
        data = signing.loads(challenge or "", salt=MFA_CHALLENGE_SALT, max_age=MFA_CHALLENGE_MAX_AGE)
    except signing.BadSignature:
        return None
    return User.objects.filter(id=data.get("uid"), is_active=True).first()


def hash_recovery_code(code):
    return hashlib.sha256(code.strip().lower().replace(" ", "").encode()).hexdigest()


def new_recovery_codes(user, count=10):
    RecoveryCode.objects.filter(user=user).delete()
    codes = [f"{secrets.token_hex(2)}-{secrets.token_hex(2)}" for _ in range(count)]
    RecoveryCode.objects.bulk_create(RecoveryCode(user=user, code_hash=hash_recovery_code(c)) for c in codes)
    return codes


def verify_totp(user, code, require_confirmed=True):
    device = MFADevice.objects.filter(user=user).first()
    if not device or (require_confirmed and not device.confirmed):
        return False
    code = re.sub(r"\s", "", code or "")
    return bool(re.fullmatch(r"\d{6}", code)) and pyotp.TOTP(device.secret).verify(code, valid_window=1)


def use_recovery_code(user, code):
    digest = hash_recovery_code(code or "")
    row = RecoveryCode.objects.filter(user=user, code_hash=digest, used_at__isnull=True).first()
    if not row:
        return False
    row.used_at = timezone.now()
    row.save(update_fields=["used_at"])
    return True


def verify_second_factor(user, code):
    return verify_totp(user, code) or use_recovery_code(user, code)


def disable_mfa(user):
    MFADevice.objects.filter(user=user).delete()
    RecoveryCode.objects.filter(user=user).delete()
    if user.mfa_enabled:
        user.mfa_enabled = False
        user.save(update_fields=["mfa_enabled"])


def too_many_attempts(key, limit=OTP_MAX_ATTEMPTS, window=OTP_TTL):
    """Count one attempt against `key`; True once the limit is exceeded."""
    cache.add(key, 0, window)
    try:
        return cache.incr(key) > limit
    except ValueError:
        cache.set(key, 1, window)
        return False


# ═════ One-time sign-in codes (SMS / email) ═════

def _otp_digest(target, code):
    return hmac.new(settings.SECRET_KEY.encode(), f"{target}:{code}".encode(), hashlib.sha256).hexdigest()


def otp_resend_wait(target):
    sent_at = cache.get(f"otp:sent:{target}")
    if not sent_at:
        return 0
    return max(0, int(OTP_RESEND_SECONDS - (timezone.now() - sent_at).total_seconds()))


def store_otp(target):
    code = f"{secrets.randbelow(10**6):06d}"
    cache.set(f"otp:code:{target}", _otp_digest(target, code), OTP_TTL)
    cache.set(f"otp:sent:{target}", timezone.now(), OTP_RESEND_SECONDS)
    cache.delete(f"otp:tries:{target}")
    return code


def check_otp(target, code):
    """Returns 'ok', 'invalid', or 'locked'."""
    if too_many_attempts(f"otp:tries:{target}"):
        cache.delete(f"otp:code:{target}")
        return "locked"
    digest = cache.get(f"otp:code:{target}")
    if digest and hmac.compare_digest(digest, _otp_digest(target, re.sub(r"\s", "", code or ""))):
        cache.delete(f"otp:code:{target}")
        cache.delete(f"otp:tries:{target}")
        return "ok"
    return "invalid"


def send_sms_code(phone, code):
    """Send via 2Factor.in. Returns True on success; False if not configured or the API failed."""
    key = settings.TWOFACTOR_API_KEY
    if not key:
        return False
    url = f"https://2factor.in/API/V1/{key}/SMS/{phone.lstrip('+')}/{code}"
    if settings.TWOFACTOR_OTP_TEMPLATE:
        url += f"/{settings.TWOFACTOR_OTP_TEMPLATE}"
    try:
        resp = requests.get(url, timeout=10)
        ok = resp.ok and resp.json().get("Status") == "Success"
        if not ok:
            log.warning("2Factor SMS failed: HTTP %s %s", resp.status_code, resp.text[:200])
        return ok
    except Exception:
        log.exception("2Factor SMS request failed")
        return False


def sms_dev_echo():
    return getattr(settings, "SMS_DEV_ECHO", False) and not settings.TWOFACTOR_API_KEY


def email_dev_echo():
    return getattr(settings, "EMAIL_OTP_DEV_ECHO", False) and email_is_console()


# ═════ Emails ═════

def frontend_link(path):
    return f"{settings.FRONTEND_URL.rstrip('/')}{path}"


def send_verification_email(user, token):
    send_mail_safe(
        "Verify your SudoOps AI email",
        f"Hi {user.name or user.email},\n\nConfirm your email address:\n{frontend_link('/auth/verify-email?token=' + token)}\n\n"
        "The link expires in 24 hours.\n\n— SudoOps AI",
        [user.email],
    )


def send_password_reset_email(user, token):
    send_mail_safe(
        "Reset your SudoOps AI password",
        f"Hi {user.name or user.email},\n\nReset your password here:\n{frontend_link('/auth/reset?token=' + token)}\n\n"
        "The link expires in 1 hour. If you didn't ask for this, ignore this email.\n\n— SudoOps AI",
        [user.email],
    )


def send_code_email(email, code, purpose="sign in"):
    return send_mail_safe(
        f"Your SudoOps AI code: {code}",
        f"Your code to {purpose} is {code}.\n\nIt expires in 10 minutes. If you didn't request it, ignore this email.\n\n— SudoOps AI",
        [email],
    )


def expiry(**kwargs):
    return timezone.now() + timedelta(**kwargs)
