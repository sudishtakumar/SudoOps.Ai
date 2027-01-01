"""/api/v1/auth/ — the frontend calls most of these without a trailing slash, so it's optional everywhere."""
from django.urls import re_path

from . import views

S = "/?$"  # optional trailing slash

urlpatterns = [
    re_path(r"^signup" + S, views.signup),
    re_path(r"^login" + S, views.login),
    re_path(r"^logout" + S, views.logout),
    re_path(r"^refresh" + S, views.RefreshView.as_view()),
    re_path(r"^verify" + S, views.VerifyView.as_view()),
    re_path(r"^me" + S, views.me),

    re_path(r"^otp/request" + S, views.otp_request),
    re_path(r"^otp/verify" + S, views.otp_verify),

    re_path(r"^mfa/verify" + S, views.mfa_verify),
    re_path(r"^mfa/setup" + S, views.mfa_setup),
    re_path(r"^mfa/confirm" + S, views.mfa_confirm),
    re_path(r"^mfa/disable" + S, views.mfa_disable),

    re_path(r"^email/verify" + S, views.email_verify),
    re_path(r"^email/resend" + S, views.email_resend),

    re_path(r"^password/reset/request" + S, views.password_reset_request),
    re_path(r"^password/reset/confirm" + S, views.password_reset_confirm),

    re_path(r"^oauth/config" + S, views.oauth_config),
    re_path(r"^oauth" + S, views.oauth_login),

    re_path(r"^recovery/request" + S, views.recovery_request),
    re_path(r"^recovery/confirm" + S, views.recovery_confirm),

    re_path(r"^sessions/revoke_others" + S, views.sessions_revoke_others),
    re_path(r"^sessions/(?P<session_id>[0-9a-fA-F-]{32,36})/revoke" + S, views.session_revoke),
    re_path(r"^sessions" + S, views.sessions),
]
