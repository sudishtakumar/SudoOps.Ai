from django.contrib import admin

from .models import ProfileComment


@admin.register(ProfileComment)
class ProfileCommentAdmin(admin.ModelAdmin):
    list_display = ["member_slug", "name", "email", "approved", "created_at"]
    list_filter = ["approved", "member_slug"]
    search_fields = ["name", "email", "body"]
    actions = ["approve", "unapprove"]

    @admin.action(description="Approve selected comments")
    def approve(self, request, queryset):
        queryset.update(approved=True)

    @admin.action(description="Hide selected comments")
    def unapprove(self, request, queryset):
        queryset.update(approved=False)
