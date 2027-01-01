from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenRefreshSerializer
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Session, User
from .services import make_mfa_challenge, normalize_phone


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "phone", "name", "avatar", "email_verified", "phone_verified",
                  "mfa_enabled", "provider", "created_at"]
        read_only_fields = ["id", "email", "phone", "avatar", "email_verified", "phone_verified",
                            "mfa_enabled", "provider", "created_at"]


class SignupSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    name = serializers.CharField(max_length=120, required=False, allow_blank=True)
    phone = serializers.CharField(required=False, allow_blank=True, allow_null=True)

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists. Try signing in.")
        return value

    def validate_phone(self, value):
        if not value:
            return None
        phone = normalize_phone(value)
        if not phone:
            raise serializers.ValidationError("Enter a valid mobile number.")
        if User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError("This mobile number is already linked to another account.")
        return phone

    def validate(self, attrs):
        probe = User(email=attrs["email"], name=attrs.get("name", ""))
        validate_password(attrs["password"], user=probe)
        return attrs

    def create(self, data):
        return User.objects.create_user(
            email=data["email"], password=data["password"],
            name=(data.get("name") or "").strip(), phone=data.get("phone"), provider="password",
        )


class SessionSerializer(serializers.ModelSerializer):
    current = serializers.SerializerMethodField()

    class Meta:
        model = Session
        fields = ["id", "user_agent", "ip", "device", "created_at", "last_active", "current"]

    def get_current(self, obj):
        ctx = self.context
        return str(obj.id) == ctx.get("current_sid") or (bool(ctx.get("current_jti")) and obj.refresh_jti == ctx["current_jti"])


class SessionAwareRefreshSerializer(TokenRefreshSerializer):
    """Refuses to refresh tokens whose session was signed out; bumps last_active."""

    def validate(self, attrs):
        try:
            sid = RefreshToken(attrs["refresh"]).get("sid")
        except Exception:
            sid = None  # let the parent raise the proper "token invalid" error
        session = Session.objects.filter(id=sid).first() if sid else None
        if session and session.revoked:
            raise InvalidToken("This session was signed out. Please sign in again.")
        data = super().validate(attrs)
        if session:
            Session.objects.filter(id=session.id).update(last_active=timezone.now())
        return data


class MFAAwareTokenObtainSerializer(TokenObtainPairSerializer):
    """simplejwt's obtain-pair, but answers with an MFA challenge when two-factor is on.
    (The app's own /auth/login view does the same with email-or-mobile identifiers.)"""

    def validate(self, attrs):
        data = super().validate(attrs)
        if self.user.mfa_enabled:
            return {"mfa_required": True, "mfa_challenge": make_mfa_challenge(self.user)}
        return data
