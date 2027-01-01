import uuid

from django.conf import settings
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra):
        if not email:
            raise ValueError("An email address is required.")
        user = self.model(email=self.normalize_email(email).lower(), **extra)
        user.set_password(password)  # None → unusable password (OAuth accounts)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra):
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra)

    def create_superuser(self, email, password=None, **extra):
        extra.setdefault("is_staff", True)
        extra.setdefault("is_superuser", True)
        extra.setdefault("email_verified", True)
        return self._create_user(email, password, **extra)


class User(AbstractUser):
    """Email-based account (no username). UUID primary key."""

    PROVIDERS = [("password", "Password"), ("google", "Google"), ("github", "GitHub"), ("microsoft", "Microsoft")]

    username = None
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=120, blank=True)
    phone = models.CharField(max_length=16, unique=True, null=True, blank=True)
    email_verified = models.BooleanField(default=False)
    phone_verified = models.BooleanField(default=False)
    mfa_enabled = models.BooleanField(default=False)
    provider = models.CharField(max_length=16, choices=PROVIDERS, default="password")
    avatar = models.CharField(max_length=8, blank=True)
    created_at = models.DateTimeField(default=timezone.now)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email

    def save(self, *args, **kwargs):
        if not self.avatar:
            src = (self.name or self.email or "U").strip()
            self.avatar = "".join(p[0] for p in src.split()[:2]).upper()[:8] or "U"
        super().save(*args, **kwargs)


class Session(models.Model):
    """One signed-in device. Tokens carry its id in the `sid` claim."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sessions")
    refresh_jti = models.CharField(max_length=64, db_index=True)
    user_agent = models.CharField(max_length=256, blank=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    device = models.CharField(max_length=32, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_active = models.DateTimeField(default=timezone.now)
    revoked = models.BooleanField(default=False)

    class Meta:
        ordering = ["-last_active"]

    def __str__(self):
        return f"{self.user} · {self.device}"


class _OneTimeToken(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    token = models.CharField(max_length=64, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)

    class Meta:
        abstract = True

    @property
    def is_valid(self):
        return not self.used and self.expires_at > timezone.now()


class EmailVerificationToken(_OneTimeToken):
    pass


class PasswordResetToken(_OneTimeToken):
    pass


class AccountRecoveryRequest(_OneTimeToken):
    """Locked-out recovery: a token held by the browser plus a 6-digit code sent by email."""

    code = models.CharField(max_length=6)


class MFADevice(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mfa_device")
    secret = models.CharField(max_length=64)
    confirmed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class RecoveryCode(models.Model):
    """Single-use MFA backup code, stored as a SHA-256 hex digest."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="recovery_codes")
    code_hash = models.CharField(max_length=128)
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class OAuthIdentity(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="oauth_identities")
    provider = models.CharField(max_length=16)
    provider_user_id = models.CharField(max_length=128)
    email = models.EmailField(blank=True)
    linked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("provider", "provider_user_id")]
