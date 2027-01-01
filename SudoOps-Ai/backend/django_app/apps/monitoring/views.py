from django.db.models import Avg, Count, Q
from django.utils import timezone
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response

from .models import Alert, Service
from .probes import probe, probe_stale_in_background
from .serializers import AlertSerializer, ServiceSerializer


@api_view(["GET"])
def summary(request):
    services = Service.objects.filter(owner=request.user)
    counts = services.aggregate(
        total=Count("id"),
        healthy=Count("id", filter=Q(status="healthy")),
        degraded=Count("id", filter=Q(status="degraded")),
        down=Count("id", filter=Q(status="down")),
        avg_latency=Avg("latency_ms", filter=~Q(status="down")),
    )
    counts["avg_latency"] = round(counts["avg_latency"] or 0, 1)
    alerts = Alert.objects.filter(service__owner=request.user)
    return Response({
        "services": counts,
        "alerts": alerts.aggregate(
            firing=Count("id", filter=Q(status="firing")),
            critical=Count("id", filter=Q(status="firing", severity="critical")),
            acknowledged=Count("id", filter=Q(status="acknowledged")),
        ),
    })


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    pagination_class = None
    search_fields = ["name", "endpoint"]
    filterset_fields = ["status"]

    def get_queryset(self):
        return Service.objects.filter(owner=self.request.user)

    def list(self, request, *args, **kwargs):
        probe_stale_in_background(request.user)  # fresh numbers on the next load
        return super().list(request, *args, **kwargs)

    def perform_create(self, serializer):
        probe(serializer.save(owner=self.request.user))

    @action(detail=True, methods=["post"], url_path="probe")
    def probe_now(self, request, pk=None):
        return Response(self.get_serializer(probe(self.get_object())).data)


class AlertViewSet(viewsets.ModelViewSet):
    serializer_class = AlertSerializer
    pagination_class = None
    filterset_fields = ["status", "severity", "service"]
    http_method_names = ["get", "post", "delete", "head", "options"]

    def get_queryset(self):
        return Alert.objects.filter(service__owner=self.request.user).select_related("service")

    def perform_create(self, serializer):
        service = serializer.validated_data.get("service")
        if not service or service.owner_id != self.request.user.id:
            raise serializers.ValidationError({"service": ["Pick one of your services."]})
        serializer.save()

    @action(detail=True, methods=["post"])
    def acknowledge(self, request, pk=None):
        alert = self.get_object()
        if alert.status == "firing":
            alert.status, alert.acknowledged_at = "acknowledged", timezone.now()
            alert.save(update_fields=["status", "acknowledged_at"])
        return Response(self.get_serializer(alert).data)

    @action(detail=True, methods=["post"])
    def resolve(self, request, pk=None):
        alert = self.get_object()
        if alert.status != "resolved":
            alert.status, alert.resolved_at = "resolved", timezone.now()
            alert.save(update_fields=["status", "resolved_at"])
        return Response(self.get_serializer(alert).data)

    @action(detail=False, methods=["post"])
    def acknowledge_all(self, request):
        count = self.get_queryset().filter(status="firing").update(status="acknowledged", acknowledged_at=timezone.now())
        return Response({"acknowledged": count}, status=status.HTTP_200_OK)
