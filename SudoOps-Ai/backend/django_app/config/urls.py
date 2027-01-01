from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView,
)
from django.http import JsonResponse

def health(_request):
    return JsonResponse({"status": "ok", "service": "sudoops-api"})

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health/", health),

    # ─── API v1 ─────────────────────────────────────
    path("api/v1/auth/",       include("apps.users.urls")),
    path("api/v1/agents/",     include("apps.agents.urls")),
    path("api/v1/pipelines/",  include("apps.pipelines.urls")),
    path("api/v1/monitoring/", include("apps.monitoring.urls")),
    path("api/v1/academy/",    include("apps.academy.urls")),
    path("api/v1/comments/",   include("apps.comments.urls")),
    path("api/v1/contact/",    include("apps.contact.urls")),

    # ─── OpenAPI docs ───────────────────────────────
    path("api/schema/",       SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/",         SpectacularSwaggerView.as_view(url_name="schema"), name="swagger"),
    path("api/redoc/",        SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
]
