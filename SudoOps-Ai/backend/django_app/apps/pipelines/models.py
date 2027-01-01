import uuid

from django.conf import settings
from django.db import models

DEFAULT_STAGES = ["Build", "Test", "Security", "Deploy"]


def default_stages():
    return list(DEFAULT_STAGES)


class Pipeline(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="pipelines")
    project = models.CharField(max_length=120)
    branch = models.CharField(max_length=120, default="main")
    stages = models.JSONField(default=default_stages)
    config = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        unique_together = [("owner", "project", "branch")]

    def __str__(self):
        return f"{self.project}/{self.branch}"


class PipelineRun(models.Model):
    STATUSES = [("pending", "Pending"), ("running", "Running"), ("success", "Success"),
                ("failed", "Failed"), ("cancelled", "Cancelled")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    pipeline = models.ForeignKey(Pipeline, on_delete=models.CASCADE, related_name="runs")
    triggered_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True,
                                     related_name="pipeline_runs")
    commit_sha = models.CharField(max_length=40, blank=True)
    commit_message = models.CharField(max_length=280, blank=True)
    status = models.CharField(max_length=16, choices=STATUSES, default="pending")
    current_stage_index = models.IntegerField(default=0)
    duration_ms = models.BigIntegerField(default=0)
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    @property
    def in_flight(self):
        return self.status in ("pending", "running")


class PipelineStageRun(models.Model):
    STATUSES = [("pending", "Pending"), ("running", "Running"), ("success", "Success"),
                ("failed", "Failed"), ("skipped", "Skipped")]

    run = models.ForeignKey(PipelineRun, on_delete=models.CASCADE, related_name="stage_runs")
    name = models.CharField(max_length=64)
    index = models.IntegerField()
    status = models.CharField(max_length=16, choices=STATUSES, default="pending")
    logs = models.TextField(blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["index"]
        unique_together = [("run", "index")]
