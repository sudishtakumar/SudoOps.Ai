"""Agent execution: Django → agent_runner (:5001) → ai_gateway (:5002) → Claude."""
import requests
from celery import shared_task
from django.conf import settings
from django.db.models import F
from django.utils import timezone

from .models import Agent, AgentTask

RUNNER_TIMEOUT = 150  # seconds — LLM calls can be slow


def execute_task(task_id):
    task = AgentTask.objects.select_related("agent").get(id=task_id)
    agent = task.agent
    task.status, task.started_at = "running", timezone.now()
    task.save(update_fields=["status", "started_at"])

    url = f"{settings.AGENT_RUNNER_URL.rstrip('/')}/agent/run"
    payload = {"agent": {"id": str(agent.id), "name": agent.name, "kind": agent.kind,
                         "description": agent.description}, "prompt": task.prompt}
    error = ""
    try:
        resp = requests.post(url, json=payload, timeout=RUNNER_TIMEOUT)
        try:
            data = resp.json()
        except ValueError:
            data = {}
        if resp.ok:
            task.result = {"agent_id": str(agent.id), "kind": agent.kind, "model": data.get("model", ""),
                           "response": data.get("response", ""), "mock": bool(data.get("mock"))}
        else:
            error = data.get("error") or f"agent_runner returned HTTP {resp.status_code}"
    except requests.ConnectionError:
        error = (f"The agent runner isn't reachable at {settings.AGENT_RUNNER_URL}. "
                 "Start backend/flask_services/agent_runner (and ai_gateway).")
    except requests.Timeout:
        error = f"The agent runner didn't answer within {RUNNER_TIMEOUT}s."

    task.finished_at = timezone.now()
    task.status = "failed" if error else "succeeded"
    task.error = error
    task.save(update_fields=["result", "error", "status", "finished_at"])

    if error:
        Agent.objects.filter(id=agent.id).update(status="error", last_error=error)
    else:
        Agent.objects.filter(id=agent.id).update(tasks_completed=F("tasks_completed") + 1, last_error="")
        Agent.objects.filter(id=agent.id, status="error").update(status="idle")
    return task.status


@shared_task(name="agents.run_agent_task")
def run_agent_task(task_id):
    return execute_task(task_id)
