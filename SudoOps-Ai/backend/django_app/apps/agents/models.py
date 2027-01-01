import uuid

from django.conf import settings
from django.db import models


class Agent(models.Model):
    KINDS = [
        ("cicd", "CI/CD"), ("security", "Security"), ("sre", "SRE"), ("finops", "FinOps"),
        ("data", "Data"), ("research", "Research"), ("cloud", "Cloud"), ("k8s", "Kubernetes"),
    ]
    STATUSES = [("running", "Running"), ("idle", "Idle"), ("error", "Error")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="agents")
    name = models.CharField(max_length=120)
    kind = models.CharField(max_length=16, choices=KINDS, default="cicd")
    description = models.TextField(blank=True)
    status = models.CharField(max_length=16, choices=STATUSES, default="idle")
    config = models.JSONField(default=dict, blank=True)
    tasks_completed = models.IntegerField(default=0)
    uptime_seconds = models.BigIntegerField(default=0)
    last_started = models.DateTimeField(null=True, blank=True)
    last_error = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class AgentTask(models.Model):
    STATUSES = [("queued", "Queued"), ("running", "Running"), ("succeeded", "Succeeded"),
                ("failed", "Failed"), ("cancelled", "Cancelled")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    agent = models.ForeignKey(Agent, on_delete=models.CASCADE, related_name="tasks")
    prompt = models.TextField()
    status = models.CharField(max_length=16, choices=STATUSES, default="queued")
    result = models.JSONField(default=dict, blank=True)
    error = models.TextField(blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def duration_ms(self):
        if self.started_at and self.finished_at:
            return int((self.finished_at - self.started_at).total_seconds() * 1000)
        return None
