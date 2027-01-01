"""Health probes. A service with an endpoint URL gets a real HTTP check; one without an
endpoint gets synthetic demo numbers so the dashboard has something to show."""
import random
import threading
import time
from datetime import timedelta

import requests
from django.db import close_old_connections
from django.db.models import Avg
from django.utils import timezone

from .models import Alert, Metric, Service

PROBE_TIMEOUT = 5          # seconds
SLOW_MS = 1500             # slower than this → degraded
STALE_AFTER = timedelta(seconds=60)

_running = set()
_lock = threading.Lock()


def probe(service):
    now = timezone.now()
    if service.endpoint:
        t0 = time.perf_counter()
        try:
            resp = requests.get(service.endpoint, timeout=PROBE_TIMEOUT, allow_redirects=True,
                                headers={"User-Agent": "SudoOps-Monitor/1.0"})
            latency = (time.perf_counter() - t0) * 1000
            if resp.status_code >= 500:
                status, detail = "down", f"HTTP {resp.status_code}"
            elif resp.status_code >= 400 or latency > SLOW_MS:
                status, detail = "degraded", f"HTTP {resp.status_code}, {latency:.0f}ms"
            else:
                status, detail = "healthy", ""
        except requests.RequestException as exc:
            latency, status, detail = 0.0, "down", type(exc).__name__
        rpm = service.rpm
    else:  # synthetic demo data
        latency = random.uniform(25, 180)
        status, detail = "healthy", ""
        rpm = random.randint(200, 4800)

    Metric.objects.bulk_create([
        Metric(service=service, name="up", value=0.0 if status == "down" else 1.0, at=now),
        Metric(service=service, name="latency", value=latency, unit="ms", at=now),
    ])
    since = now - timedelta(hours=24)
    up = Metric.objects.filter(service=service, name="up", at__gte=since).aggregate(v=Avg("value"))["v"]

    previous = service.status
    service.status, service.latency_ms, service.rpm = status, round(latency, 1), rpm
    service.uptime_pct = round((up if up is not None else 1.0) * 100, 2)
    service.last_probed_at = now
    service.save(update_fields=["status", "latency_ms", "rpm", "uptime_pct", "last_probed_at"])
    _raise_alerts(service, previous, detail)
    return service


def _raise_alerts(service, previous, detail):
    """One open alert per problem: critical while down, warning while degraded. People resolve them."""
    if service.status == "healthy":
        return
    severity = "critical" if service.status == "down" else "warning"
    if Alert.objects.filter(service=service, severity=severity, status__in=["firing", "acknowledged"]).exists():
        return
    Alert.objects.create(service=service, severity=severity,
                         message=f"Service is {service.status} ({detail or 'no response'})"[:280])


def probe_stale_in_background(owner):
    """Re-probe this user's services that haven't been checked for a minute, without blocking the request."""
    cutoff = timezone.now() - STALE_AFTER
    ids = [str(i) for i in Service.objects.filter(owner=owner).exclude(last_probed_at__gte=cutoff).values_list("id", flat=True)]
    with _lock:
        ids = [i for i in ids if i not in _running]
        _running.update(ids)
    if ids:
        threading.Thread(target=_probe_ids, args=(ids,), daemon=True).start()


def _probe_ids(ids):
    close_old_connections()
    try:
        for service in Service.objects.filter(id__in=ids):
            try:
                probe(service)
            except Exception:
                pass
    finally:
        with _lock:
            _running.difference_update(ids)
        close_old_connections()
