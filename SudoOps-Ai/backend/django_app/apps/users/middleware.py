from datetime import timedelta

from django.http import JsonResponse
from django.utils import timezone
from rest_framework_simplejwt.tokens import AccessToken

TOUCH_EVERY = timedelta(seconds=60)


class SessionTrackingMiddleware:
    """For API calls with a bearer token: reject tokens of signed-out sessions (401, so the
    client's refresh fails and it signs out) and keep the session's `last_active` fresh."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        sid = self._session_id(request)
        if sid:
            from .models import Session  # app registry is ready by request time

            row = Session.objects.filter(id=sid).values("revoked", "last_active").first()
            if row and row["revoked"]:
                return JsonResponse({"detail": "This session was signed out.", "code": "session_revoked"}, status=401)
            now = timezone.now()
            if row and now - row["last_active"] > TOUCH_EVERY:
                Session.objects.filter(id=sid).update(last_active=now)
        return self.get_response(request)

    @staticmethod
    def _session_id(request):
        if not request.path.startswith("/api/"):
            return None
        header = request.META.get("HTTP_AUTHORIZATION", "")
        if not header.startswith("Bearer "):
            return None
        try:
            return AccessToken(header[7:].strip()).get("sid")
        except Exception:
            return None  # invalid/expired — DRF's authentication answers that
