from django.contrib import admin

from .models import Pipeline, PipelineRun, PipelineStageRun


class StageRunInline(admin.TabularInline):
    model = PipelineStageRun
    extra = 0


@admin.register(Pipeline)
class PipelineAdmin(admin.ModelAdmin):
    list_display = ["project", "branch", "owner", "created_at"]
    search_fields = ["project", "branch", "owner__email"]


@admin.register(PipelineRun)
class PipelineRunAdmin(admin.ModelAdmin):
    list_display = ["pipeline", "status", "commit_message", "duration_ms", "created_at"]
    list_filter = ["status"]
    inlines = [StageRunInline]
