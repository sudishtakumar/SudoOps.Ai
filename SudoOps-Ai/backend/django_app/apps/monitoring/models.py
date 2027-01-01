import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class Service(models.Model):
    STATUSES = [("healthy", "Healthy"), ("degraded", "Degraded"), ("down", "Down")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="services")
    name = models.CharField(max_length=120)
    endpoint = models.URLField(blank=True)
    status = models.CharField(max_length=16, choices=STATUSES, default="healthy")
    latency_ms = models.FloatField(default=0)
    uptime_pct = models.FloatField(default=100.0)
    rpm = models.IntegerField(default=0)
    last_probed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]
        unique_together = [("owner", "name")]

    def __str__(self):
        return self.name


class Metric(models.Model):
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="metrics")
    name = models.CharField(max_length=64)
    value = models.FloatField()
    unit = models.CharField(max_length=16, blank=True)
    at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        ordering = ["-at"]
        indexes = [models.Index(fields=["service", "name", "at"])]


class Alert(models.Model):
    SEVERITIES = [("info", "Info"), ("warning", "Warning"), ("critical", "Critical")]
    STATUSES = [("firing", "Firing"), ("acknowledged", "Acknowledged"), ("resolved", "Resolved")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    service = models.ForeignKey(Service, on_delete=models.CASCADE, null=True, blank=True, related_name="alerts")
    severity = models.CharField(max_length=16, choices=SEVERITIES, default="warning")
    status = models.CharField(max_length=16, choices=STATUSES, default="firing")
    message = models.CharField(max_length=280)
    fired_at = models.DateTimeField(default=timezone.now)
    acknowledged_at = models.DateTimeField(null=True, blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-fired_at"]
