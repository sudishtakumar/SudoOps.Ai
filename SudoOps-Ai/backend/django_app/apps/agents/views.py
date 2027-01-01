from django.db.models import Prefetch
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Agent, AgentTask
from .serializers import AgentSerializer, AgentTaskSerializer, InvokeSerializer
from .tasks import run_agent_task


def _bank_uptime(agent, now):
    """Fold the current running stretch into uptime_seconds."""
    if agent.status == "running" and agent.last_started:
        agent.uptime_seconds += max(0, int((now - agent.last_started).total_seconds()))


class AgentViewSet(viewsets.ModelViewSet):
    serializer_class = AgentSerializer
    pagination_class = None
    search_fields = ["name", "description"]
    filterset_fields = ["kind", "status"]

    def get_queryset(self):
        return (Agent.objects.filter(owner=self.request.user)
                .prefetch_related(Prefetch("tasks", queryset=AgentTask.objects.order_by("-created_at"))))

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def _respond(self, agent):
        return Response(self.get_serializer(self.get_queryset().get(pk=agent.pk)).data)

    @action(detail=True, methods=["post"])
    def start(self, request, pk=None):
        agent = self.get_object()
        if agent.status != "running":
            agent.status, agent.last_started, agent.last_error = "running", timezone.now(), ""
            agent.save(update_fields=["status", "last_started", "last_error", "updated_at"])
        return self._respond(agent)

    @action(detail=True, methods=["post"])
    def stop(self, request, pk=None):
        agent = self.get_object()
        _bank_uptime(agent, timezone.now())
        agent.status = "idle"
        agent.save(update_fields=["status", "uptime_seconds", "updated_at"])
        return self._respond(agent)

    @action(detail=True, methods=["post"])
    def restart(self, request, pk=None):
        agent = self.get_object()
        now = timezone.now()
        _bank_uptime(agent, now)
        agent.status, agent.last_started, agent.last_error = "running", now, ""
        agent.save(update_fields=["status", "uptime_seconds", "last_started", "last_error", "updated_at"])
        return self._respond(agent)

    @action(detail=True, methods=["post"])
    def invoke(self, request, pk=None):
        agent = self.get_object()
        ser = InvokeSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        task = AgentTask.objects.create(agent=agent, prompt=ser.validated_data["prompt"])
        run_agent_task.delay(str(task.id))  # runs inline in dev (CELERY_TASK_ALWAYS_EAGER)
        task.refresh_from_db()
        return Response(AgentTaskSerializer(task).data, status=status.HTTP_201_CREATED)


class AgentTaskViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = AgentTaskSerializer
    filterset_fields = ["agent", "status"]

    def get_queryset(self):
        return AgentTask.objects.filter(agent__owner=self.request.user)
