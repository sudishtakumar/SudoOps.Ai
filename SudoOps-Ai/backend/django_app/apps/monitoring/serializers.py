from rest_framework import serializers

from .models import Alert, Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ["id", "name", "endpoint", "status", "latency_ms", "uptime_pct", "rpm", "last_probed_at", "created_at"]
        read_only_fields = ["id", "status", "latency_ms", "uptime_pct", "rpm", "last_probed_at", "created_at"]

    def validate_name(self, value):
        value = value.strip()
        qs = Service.objects.filter(owner=self.context["request"].user, name__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(f"You already monitor a service called {value}.")
        return value


class AlertSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source="service.name", default="", read_only=True)

    class Meta:
        model = Alert
        fields = ["id", "service", "service_name", "severity", "status", "message", "fired_at",
                  "acknowledged_at", "resolved_at"]
        read_only_fields = ["id", "status", "fired_at", "acknowledged_at", "resolved_at"]
