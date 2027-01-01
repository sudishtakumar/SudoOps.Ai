from rest_framework import serializers

from .models import Pipeline, PipelineRun, PipelineStageRun, default_stages


class StageRunSerializer(serializers.ModelSerializer):
    class Meta:
        model = PipelineStageRun
        fields = ["name", "index", "status", "logs", "started_at", "finished_at"]


class PipelineRunSerializer(serializers.ModelSerializer):
    stage_runs = StageRunSerializer(many=True, read_only=True)

    class Meta:
        model = PipelineRun
        fields = ["id", "pipeline", "commit_sha", "commit_message", "status", "current_stage_index", "duration_ms",
                  "started_at", "finished_at", "created_at", "stage_runs"]
        read_only_fields = fields


class PipelineSerializer(serializers.ModelSerializer):
    latest_run = serializers.SerializerMethodField()
    stages = serializers.ListField(child=serializers.CharField(max_length=64), required=False, allow_empty=False)

    class Meta:
        model = Pipeline
        fields = ["id", "project", "branch", "stages", "config", "created_at", "latest_run"]
        read_only_fields = ["id", "created_at", "latest_run"]

    def get_latest_run(self, obj):
        run = obj.runs.order_by("-created_at").prefetch_related("stage_runs").first()
        return PipelineRunSerializer(run).data if run else None

    def validate(self, attrs):
        user = self.context["request"].user
        project = attrs.get("project", getattr(self.instance, "project", ""))
        branch = attrs.get("branch", getattr(self.instance, "branch", "main"))
        clash = Pipeline.objects.filter(owner=user, project=project, branch=branch)
        if self.instance:
            clash = clash.exclude(pk=self.instance.pk)
        if clash.exists():
            raise serializers.ValidationError({"project": [f"A pipeline for {project} / {branch} already exists."]})
        if not self.instance and not attrs.get("stages"):
            attrs["stages"] = default_stages()
        return attrs


class TriggerSerializer(serializers.Serializer):
    commit_message = serializers.CharField(max_length=280, required=False, allow_blank=True)
    commit_sha = serializers.RegexField(r"^[0-9a-fA-F]{7,40}$", required=False, allow_blank=True)
