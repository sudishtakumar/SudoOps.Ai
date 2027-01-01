from rest_framework.routers import DefaultRouter

from .views import PipelineRunViewSet, PipelineViewSet

router = DefaultRouter()
router.register(r"runs", PipelineRunViewSet, basename="pipeline-run")  # before the catch-all pipeline detail route
router.register(r"", PipelineViewSet, basename="pipeline")

urlpatterns = router.urls
