"""Small helpers shared by the SudoOps apps (not a Django app itself)."""
import logging

from django.conf import settings
from django.core.mail import EmailMessage

log = logging.getLogger("sudoops")


def client_ip(request):
    """Best-effort client IP (first X-Forwarded-For hop, else REMOTE_ADDR)."""
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    ip = forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR", "")
    return ip or None


def email_is_console():
    """True while mail is only printed to the backend console (no SMTP password yet)."""
    return "console" in settings.EMAIL_BACKEND or "locmem" in settings.EMAIL_BACKEND


def send_mail_safe(subject, body, to, cc=None, reply_to=None):
    """Send an email without ever failing the request that triggered it. Returns True if sent."""
    try:
        EmailMessage(
            subject=subject, body=body, from_email=settings.DEFAULT_FROM_EMAIL,
            to=list(to), cc=list(cc or []), reply_to=list(reply_to or []),
        ).send(fail_silently=False)
        return True
    except Exception:  # SMTP down, bad credentials, timeout…
        log.exception("Email to %s failed: %s", to, subject)
        return False
