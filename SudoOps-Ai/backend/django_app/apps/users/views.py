import secrets

import pyotp
from django.contrib.auth.password_validation import validate_password
from django.core.cache import cache
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView, TokenVerifyView

from . import oauth, services as svc
from .models import (AccountRecoveryRequest, EmailVerificationToken, MFADevice, OAuthIdentity,
                     PasswordResetToken, Session, User)
from .serializers import SessionAwareRefreshSerializer, SessionSerializer, SignupSerializer, UserSerializer


def public(*methods):
    """Decorator stack for endpoints that must work without (or with a stale) access token."""
    def wrap(fn):
        fn = throttle_classes([AnonRateThrottle])(fn)
        fn = permission_classes([AllowAny])(fn)
        fn = authentication_classes([])(fn)
        return api_view(list(methods))(fn)
    return wrap


def private(*methods):
    def wrap(fn):
        fn = permission_classes([IsAuthenticated])(fn)
        return api_view(list(methods))(fn)
    return wrap


def bad(detail, code=status.HTTP_400_BAD_REQUEST):
    return Response({"detail": detail}, status=code)


def password_errors(password, user=None):
    try:
        validate_password(password or "", user=user)
    except DjangoValidationError as exc:
        return Response({"new_password": list(exc.messages)}, status=status.HTTP_400_BAD_REQUEST)
    return None


def current_sid(request):
    return svc.session_id_from_token(request.auth) if request.auth is not None else None


# ═════ Sign up / sign in ═════

@public("POST")
def signup(request):
    ser = SignupSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    with transaction.atomic():
        user = ser.save()
        token = EmailVerificationToken.objects.create(user=user, token=secrets.token_urlsafe(32), expires_at=svc.expiry(hours=24))
    svc.send_verification_email(user, token.token)
    return Response(svc.issue_tokens(user, request), status=status.HTTP_201_CREATED)


@public("POST")
def login(request):
    identifier = (request.data.get("identifier") or request.data.get("email") or "").strip()
    password = request.data.get("password") or ""
    if not identifier or not password:
        return bad("Enter your email or mobile number and your password.")
    if "@" in identifier:
        user = User.objects.filter(email__iexact=identifier).first()
    else:
        phone = svc.normalize_phone(identifier)
        user = User.objects.filter(phone=phone).first() if phone else None
    tries_key = f"login:tries:{identifier.lower()}"
    if (cache.get(tries_key) or 0) >= 10:
        return bad("Too many failed attempts. Wait 15 minutes and try again.", status.HTTP_429_TOO_MANY_REQUESTS)
    if not user or not user.check_password(password):
        svc.too_many_attempts(tries_key, limit=10, window=900)
        return bad("Incorrect email/mobile number or password.", status.HTTP_401_UNAUTHORIZED)
    cache.delete(tries_key)
    if not user.is_active:
        return bad("This account is disabled.", status.HTTP_403_FORBIDDEN)
    return Response(svc.sign_in_response(user, request))


def _otp_target(data):
    """→ (cache key target, user or None, channel, address) or an error Response."""
    if data.get("phone"):
        phone = svc.normalize_phone(data["phone"])
        if not phone:
            return bad("Enter a valid 10-digit mobile number.")
        return f"phone:{phone}", User.objects.filter(phone=phone, is_active=True).first(), "phone", phone
    email = (data.get("email") or "").strip().lower()
    if not email or "@" not in email:
        return bad("Enter your mobile number or email address.")
    return f"email:{email}", User.objects.filter(email__iexact=email, is_active=True).first(), "email", email


@public("POST")
def otp_request(request):
    target = _otp_target(request.data)
    if isinstance(target, Response):
        return target
    key, user, channel, address = target
    if not user:
        what = "mobile number" if channel == "phone" else "email address"
        return bad(f"No account uses this {what}. Sign up first, or sign in another way.", status.HTTP_404_NOT_FOUND)
    wait = svc.otp_resend_wait(key)
    if wait:
        return Response({"detail": f"Please wait {wait}s before requesting another code.", "resend_in": wait},
                        status=status.HTTP_429_TOO_MANY_REQUESTS)
    code = svc.store_otp(key)
    body = {"resend_in": svc.OTP_RESEND_SECONDS}
    if channel == "phone":
        if svc.send_sms_code(address, code):
            pass
        elif svc.sms_dev_echo():
            body["dev_code"] = code
        else:
            return bad("We couldn't send the SMS. Please try again, or sign in with email.", status.HTTP_502_BAD_GATEWAY)
    else:
        svc.send_code_email(address, code)
        if svc.email_dev_echo():
            body["dev_code"] = code
    return Response(body)


@public("POST")
def otp_verify(request):
    target = _otp_target(request.data)
    if isinstance(target, Response):
        return target
    key, user, channel, _ = target
    result = svc.check_otp(key, request.data.get("code"))
    if result == "locked":
        return bad("Too many wrong codes. Request a new one.", status.HTTP_429_TOO_MANY_REQUESTS)
    if result != "ok" or not user:
        return bad("That code is incorrect or has expired.")
    field = "phone_verified" if channel == "phone" else "email_verified"
    if not getattr(user, field):
        setattr(user, field, True)
        user.save(update_fields=[field])
    return Response(svc.sign_in_response(user, request))


@public("POST")
def mfa_verify(request):
    challenge = request.data.get("mfa_challenge")
    user = svc.read_mfa_challenge(challenge)
    if not user:
        return bad("Your sign-in attempt expired. Please log in again.", status.HTTP_401_UNAUTHORIZED)
    if svc.too_many_attempts(f"mfa:tries:{challenge[-24:]}", limit=5, window=svc.MFA_CHALLENGE_MAX_AGE):
        return bad("Too many wrong codes. Please log in again.", status.HTTP_429_TOO_MANY_REQUESTS)
    if not svc.verify_second_factor(user, request.data.get("code")):
        return bad("That code is incorrect. Use the 6-digit code from your authenticator app or a recovery code.")
    return Response(svc.issue_tokens(user, request))


@public("POST")
def logout(request):
    raw = request.data.get("refresh")
    if raw:
        try:
            token = RefreshToken(raw)
            sid = token.get("sid")
            if sid:
                Session.objects.filter(id=sid).update(revoked=True)
            token.blacklist()
        except TokenError:
            pass  # already expired/blacklisted — the client is signing out anyway
    return Response(status=status.HTTP_205_RESET_CONTENT)


class RefreshView(TokenRefreshView):
    serializer_class = SessionAwareRefreshSerializer
    authentication_classes = []


class VerifyView(TokenVerifyView):
    authentication_classes = []


# ═════ Current user + sessions ═════

@private("GET", "PATCH")
def me(request):
    if request.method == "PATCH":
        ser = UserSerializer(request.user, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
    return Response(UserSerializer(request.user).data)


@private("GET")
def sessions(request):
    qs = Session.objects.filter(user=request.user, revoked=False).order_by("-last_active")
    ctx = {"current_sid": current_sid(request), "current_jti": request.query_params.get("current_jti") or ""}
    return Response(SessionSerializer(qs, many=True, context=ctx).data)


@private("DELETE", "POST")
def session_revoke(request, session_id):
    updated = Session.objects.filter(user=request.user, id=session_id, revoked=False).update(revoked=True)
    if not updated:
        return bad("Session not found.", status.HTTP_404_NOT_FOUND)
    return Response(status=status.HTTP_204_NO_CONTENT)


@private("POST")
def sessions_revoke_others(request):
    keep = current_sid(request)
    if not keep and request.data.get("current_refresh_jti"):
        row = Session.objects.filter(user=request.user, refresh_jti=request.data["current_refresh_jti"]).first()
        keep = row.id if row else None
    if not keep:
        return bad("Couldn't tell which session is this one, so nothing was signed out.")
    count = svc.revoke_sessions(request.user, keep_session_id=keep)
    return Response({"revoked": count})


# ═════ Email verification ═════

@private("POST")
def email_resend(request):
    user = request.user
    if user.email_verified:
        return Response({"detail": "Your email is already verified."})
    token = EmailVerificationToken.objects.create(user=user, token=secrets.token_urlsafe(32), expires_at=svc.expiry(hours=24))
    svc.send_verification_email(user, token.token)
    body = {"detail": f"Verification email sent to {user.email}."}
    if svc.email_dev_echo():
        body["token"] = token.token
    return Response(body)


@public("POST")
def email_verify(request):
    row = EmailVerificationToken.objects.select_related("user").filter(token=request.data.get("token") or "").first()
    if not row or not row.is_valid:
        if row and row.used and row.user.email_verified:
            return Response({"detail": "Your email is already verified."})
        return bad("This verification link is invalid or has expired. Request a new one.")
    row.used = True
    row.save(update_fields=["used"])
    row.user.email_verified = True
    row.user.save(update_fields=["email_verified"])
    return Response({"detail": "Email verified."})


# ═════ Password reset ═════

@public("POST")
def password_reset_request(request):
    email = (request.data.get("email") or "").strip()
    user = User.objects.filter(email__iexact=email, is_active=True).first() if email else None
    if user:
        token = PasswordResetToken.objects.create(user=user, token=secrets.token_urlsafe(32), expires_at=svc.expiry(hours=1))
        svc.send_password_reset_email(user, token.token)
    return Response({"detail": "If an account exists for that email, a reset link is on its way."})


@public("POST")
def password_reset_confirm(request):
    row = PasswordResetToken.objects.select_related("user").filter(token=request.data.get("token") or "").first()
    if not row or not row.is_valid:
        return bad("This reset link is invalid or has expired. Request a new one.")
    user = row.user
    password = request.data.get("new_password") or ""
    if (err := password_errors(password, user)) is not None:
        return err
    with transaction.atomic():
        user.set_password(password)
        user.save(update_fields=["password"])
        row.used = True
        row.save(update_fields=["used"])
        svc.revoke_sessions(user)
    return Response({"detail": "Password updated. Sign in with your new password."})


# ═════ MFA setup ═════

@private("POST")
def mfa_setup(request):
    user = request.user
    if user.mfa_enabled:
        return bad("Two-factor authentication is already on.")
    secret = pyotp.random_base32()
    MFADevice.objects.update_or_create(user=user, defaults={"secret": secret, "confirmed": False})
    codes = svc.new_recovery_codes(user)
    uri = pyotp.TOTP(secret).provisioning_uri(name=user.email, issuer_name="SudoOps AI")
    return Response({"secret": secret, "otpauth_url": uri, "recovery_codes": codes})


@private("POST")
def mfa_confirm(request):
    user = request.user
    device = MFADevice.objects.filter(user=user).first()
    if not device:
        return bad("Start two-factor setup first.")
    if not svc.verify_totp(user, request.data.get("code"), require_confirmed=False):
        return bad("That code didn't match. Check your authenticator app's clock and try again.")
    device.confirmed = True
    device.save(update_fields=["confirmed"])
    user.mfa_enabled = True
    user.save(update_fields=["mfa_enabled"])
    return Response({"detail": "Two-factor authentication is on."})


@private("POST")
def mfa_disable(request):
    user = request.user
    if not user.mfa_enabled:
        return Response({"detail": "Two-factor authentication is already off."})
    if not svc.verify_second_factor(user, request.data.get("code")):
        return bad("That code is incorrect.")
    svc.disable_mfa(user)
    return Response({"detail": "Two-factor authentication is off."})


# ═════ Account recovery (locked out of MFA) ═════

@public("POST")
def recovery_request(request):
    email = (request.data.get("email") or "").strip()
    user = User.objects.filter(email__iexact=email, is_active=True).first() if email else None
    token = secrets.token_urlsafe(32)
    body = {"recovery_token": token, "detail": "If that account exists, we've emailed it a 6-digit recovery code."}
    if user:
        code = f"{secrets.randbelow(10**6):06d}"
        AccountRecoveryRequest.objects.create(user=user, token=token, code=code, expires_at=svc.expiry(minutes=30))
        svc.send_code_email(user.email, code, purpose="recover your account")
        if svc.email_dev_echo():
            body["dev_code"] = code
    return Response(body)


@public("POST")
def recovery_confirm(request):
    token = request.data.get("recovery_token") or ""
    row = AccountRecoveryRequest.objects.select_related("user").filter(token=token).first()
    if svc.too_many_attempts(f"recovery:tries:{token[-24:]}", limit=5, window=1800):
        return bad("Too many wrong codes. Start recovery again.", status.HTTP_429_TOO_MANY_REQUESTS)
    if not row or not row.is_valid or not secrets.compare_digest(row.code, (request.data.get("code") or "").strip()):
        return bad("That recovery code is incorrect or has expired.")
    user = row.user
    password = request.data.get("new_password") or ""
    if (err := password_errors(password, user)) is not None:
        return err
    with transaction.atomic():
        user.set_password(password)
        user.save(update_fields=["password"])
        svc.disable_mfa(user)
        svc.revoke_sessions(user)
        row.used = True
        row.save(update_fields=["used"])
    return Response({"detail": "Account recovered. Two-factor is off — sign in and turn it back on."})


# ═════ OAuth ═════

@public("GET")
def oauth_config(request):
    return Response(oauth.config())


@public("POST")
def oauth_login(request):
    provider = (request.data.get("provider") or "").lower()
    try:
        provider_uid, email, name, verified = oauth.fetch_identity(provider, request.data.get("code"))
    except oauth.OAuthFailed as exc:
        return bad(str(exc))
    except Exception:
        return bad("Couldn't reach the sign-in provider. Please try again.", status.HTTP_502_BAD_GATEWAY)

    identity = OAuthIdentity.objects.select_related("user").filter(provider=provider, provider_user_id=provider_uid).first()
    user = identity.user if identity else None
    if not user:
        if not email:
            return bad("Your account didn't share an email address, so we can't sign you in.")
        user = User.objects.filter(email__iexact=email).first()
        if user and not verified:
            return bad("That email isn't verified with the provider. Sign in with your password instead.")
        if not user:
            user = User.objects.create_user(email=email, password=None, name=name or "", provider=provider,
                                            email_verified=verified)
        OAuthIdentity.objects.create(user=user, provider=provider, provider_user_id=provider_uid, email=email)
    if not user.is_active:
        return bad("This account is disabled.", status.HTTP_403_FORBIDDEN)
    if verified and not user.email_verified:
        user.email_verified = True
        user.save(update_fields=["email_verified"])
    return Response(svc.sign_in_response(user, request))
