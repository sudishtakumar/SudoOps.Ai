from django.contrib import admin

from .models import Alert, Metric, Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ["name", "owner", "status", "latency_ms", "uptime_pct", "last_probed_at"]
    list_filter = ["status"]
    search_fields = ["name", "endpoint", "owner__email"]


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ["message", "service", "severity", "status", "fired_at"]
    list_filter = ["severity", "status"]


@admin.register(Metric)
class MetricAdmin(admin.ModelAdmin):
    list_display = ["service", "name", "value", "unit", "at"]
    list_filter = ["name"]
