from rest_framework import serializers

from .models import Agent, AgentTask


class AgentTaskSerializer(serializers.ModelSerializer):
    duration_ms = serializers.IntegerField(read_only=True)

    class Meta:
        model = AgentTask
        fields = ["id", "agent", "prompt", "status", "result", "error", "duration_ms",
                  "started_at", "finished_at", "created_at"]
        read_only_fields = fields


class AgentSerializer(serializers.ModelSerializer):
    kind_display = serializers.CharField(source="get_kind_display", read_only=True)
    recent_tasks = serializers.SerializerMethodField()

    class Meta:
        model = Agent
        fields = ["id", "name", "kind", "kind_display", "description", "status", "config", "tasks_completed",
                  "uptime_seconds", "last_started", "last_error", "created_at", "updated_at", "recent_tasks"]
        read_only_fields = ["id", "status", "tasks_completed", "uptime_seconds", "last_started", "last_error",
                            "created_at", "updated_at"]

    def get_recent_tasks(self, obj):
        return AgentTaskSerializer(obj.tasks.all()[:5], many=True).data


class InvokeSerializer(serializers.Serializer):
    prompt = serializers.CharField(max_length=8000, trim_whitespace=True)
