from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Pipeline, PipelineRun
from .serializers import PipelineRunSerializer, PipelineSerializer, TriggerSerializer
from .tasks import create_run, dispatch


def _run_response(run, code=status.HTTP_200_OK):
    run = PipelineRun.objects.prefetch_related("stage_runs").get(pk=run.pk)
    return Response(PipelineRunSerializer(run).data, status=code)


class PipelineViewSet(viewsets.ModelViewSet):
    serializer_class = PipelineSerializer
    pagination_class = None
    search_fields = ["project", "branch"]

    def get_queryset(self):
        return Pipeline.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["post"])
    def trigger(self, request, pk=None):
        pipeline = self.get_object()
        if pipeline.runs.filter(status__in=["pending", "running"]).exists():
            return Response({"detail": "A run is already in progress for this pipeline."}, status=status.HTTP_409_CONFLICT)
        ser = TriggerSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        run = create_run(pipeline, request.user, ser.validated_data.get("commit_message") or "Manual run",
                         ser.validated_data.get("commit_sha", ""))
        dispatch(run)
        return _run_response(run, status.HTTP_201_CREATED)


class PipelineRunViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = PipelineRunSerializer
    filterset_fields = ["pipeline", "status"]

    def get_queryset(self):
        return PipelineRun.objects.filter(pipeline__owner=self.request.user).prefetch_related("stage_runs")

    @action(detail=True, methods=["post"])
    def retry(self, request, pk=None):
        old = self.get_object()
        if old.pipeline.runs.filter(status__in=["pending", "running"]).exists():
            return Response({"detail": "A run is already in progress for this pipeline."}, status=status.HTTP_409_CONFLICT)
        run = create_run(old.pipeline, request.user, f"Retry of {old.commit_message}".strip(), old.commit_sha)
        dispatch(run)
        return _run_response(run, status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        run = self.get_object()
        if not run.in_flight:
            return Response({"detail": f"This run already finished ({run.status})."}, status=status.HTTP_400_BAD_REQUEST)
        was_pending = run.status == "pending"
        run.status = "cancelled"
        fields = ["status"]
        if was_pending:  # never started — close it out here; a running one is closed by its executor
            run.finished_at = timezone.now()
            run.stage_runs.update(status="skipped")
            fields.append("finished_at")
        run.save(update_fields=fields)
        return _run_response(run)
