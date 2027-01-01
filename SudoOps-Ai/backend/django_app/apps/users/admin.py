from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import (AccountRecoveryRequest, EmailVerificationToken, MFADevice, OAuthIdentity,
                     PasswordResetToken, RecoveryCode, Session, User)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ["-created_at"]
    list_display = ["email", "name", "phone", "provider", "email_verified", "mfa_enabled", "is_staff", "created_at"]
    list_filter = ["provider", "email_verified", "mfa_enabled", "is_staff", "is_active"]
    search_fields = ["email", "name", "phone"]
    readonly_fields = ["id", "created_at", "last_login", "date_joined"]
    fieldsets = [
        (None, {"fields": ["id", "email", "password"]}),
        ("Profile", {"fields": ["name", "phone", "avatar", "provider"]}),
        ("Verification", {"fields": ["email_verified", "phone_verified", "mfa_enabled"]}),
        ("Permissions", {"fields": ["is_active", "is_staff", "is_superuser", "groups", "user_permissions"]}),
        ("Dates", {"fields": ["last_login", "date_joined", "created_at"]}),
    ]
    add_fieldsets = [(None, {"classes": ["wide"], "fields": ["email", "name", "password1", "password2"]})]


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ["user", "device", "ip", "created_at", "last_active", "revoked"]
    list_filter = ["revoked", "device"]
    search_fields = ["user__email", "ip"]


@admin.register(OAuthIdentity)
class OAuthIdentityAdmin(admin.ModelAdmin):
    list_display = ["user", "provider", "email", "linked_at"]


@admin.register(MFADevice)
class MFADeviceAdmin(admin.ModelAdmin):
    list_display = ["user", "confirmed", "created_at"]
    exclude = ["secret"]


for model in (EmailVerificationToken, PasswordResetToken, AccountRecoveryRequest, RecoveryCode):
    admin.site.register(model)
