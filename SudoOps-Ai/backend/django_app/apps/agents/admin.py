from django.contrib import admin

from .models import Agent, AgentTask


@admin.register(Agent)
class AgentAdmin(admin.ModelAdmin):
    list_display = ["name", "kind", "status", "owner", "tasks_completed", "created_at"]
    list_filter = ["kind", "status"]
    search_fields = ["name", "owner__email"]


@admin.register(AgentTask)
class AgentTaskAdmin(admin.ModelAdmin):
    list_display = ["agent", "status", "created_at", "finished_at"]
    list_filter = ["status"]
