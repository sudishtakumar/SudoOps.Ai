from django.contrib import admin

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "email", "company", "inquiry", "handled", "created_at"]
    list_filter = ["handled", "inquiry"]
    search_fields = ["name", "email", "company", "message"]
    list_editable = ["handled"]
