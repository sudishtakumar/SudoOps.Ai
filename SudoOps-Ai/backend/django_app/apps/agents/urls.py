from rest_framework.routers import DefaultRouter

from .views import AgentTaskViewSet, AgentViewSet

router = DefaultRouter()
router.register(r"tasks", AgentTaskViewSet, basename="agent-task")  # before the catch-all agent detail route
router.register(r"", AgentViewSet, basename="agent")

urlpatterns = router.urls
