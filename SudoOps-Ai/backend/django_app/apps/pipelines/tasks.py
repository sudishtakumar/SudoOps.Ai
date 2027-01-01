"""Pipeline execution. There's no real CI runner behind this yet: each stage is simulated
(a short delay and an occasional failure) so the dashboard shows live progress."""
import random
import secrets
import threading
import time

from celery import shared_task
from django.conf import settings
from django.db import close_old_connections, transaction
from django.utils import timezone

from .models import PipelineRun, PipelineStageRun

FAILURE_RATE = {"Test": 0.12, "Security": 0.12}  # chance a stage fails in the simulation


def create_run(pipeline, user, commit_message="", commit_sha=""):
    with transaction.atomic():
        run = PipelineRun.objects.create(
            pipeline=pipeline, triggered_by=user, status="pending",
            commit_sha=(commit_sha or secrets.token_hex(20))[:40], commit_message=(commit_message or "")[:280],
        )
        PipelineStageRun.objects.bulk_create(
            PipelineStageRun(run=run, name=str(name)[:64], index=i) for i, name in enumerate(pipeline.stages or [])
        )
    return run


def execute_run(run_id):
    close_old_connections()
    try:
        _execute(run_id)
    finally:
        close_old_connections()


def _execute(run_id):
    run = PipelineRun.objects.get(id=run_id)
    if run.status != "pending":
        return run.status
    run.status, run.started_at = "running", timezone.now()
    run.save(update_fields=["status", "started_at"])

    outcome = "success"
    stages = list(run.stage_runs.order_by("index"))
    for stage in stages:
        run.refresh_from_db(fields=["status"])
        if run.status == "cancelled":
            outcome = "cancelled"
            break
        run.current_stage_index = stage.index
        run.save(update_fields=["current_stage_index"])
        stage.status, stage.started_at = "running", timezone.now()
        stage.save(update_fields=["status", "started_at"])

        time.sleep(random.uniform(1.2, 2.8))

        failed = random.random() < FAILURE_RATE.get(stage.name, 0.0)
        stage.status = "failed" if failed else "success"
        stage.logs = f"[stage {stage.name}] {'simulated failure' if failed else 'completed OK'}"
        stage.finished_at = timezone.now()
        stage.save(update_fields=["status", "logs", "finished_at"])
        if failed:
            outcome = "failed"
            break

    run.stage_runs.filter(status__in=["pending", "running"]).update(status="skipped")
    run.refresh_from_db(fields=["status"])
    run.finished_at = timezone.now()
    run.status = "cancelled" if run.status == "cancelled" else outcome
    run.duration_ms = int((run.finished_at - run.started_at).total_seconds() * 1000)
    run.save(update_fields=["status", "finished_at", "duration_ms"])
    return run.status


@shared_task(name="pipelines.execute_run")
def execute_run_task(run_id):
    return execute_run(run_id)


def dispatch(run):
    """Run in the background: a Celery worker in production, a thread in dev (eager Celery would block the request)."""
    if getattr(settings, "CELERY_TASK_ALWAYS_EAGER", False):
        threading.Thread(target=execute_run, args=(str(run.id),), daemon=True).start()
    else:
        execute_run_task.delay(str(run.id))
