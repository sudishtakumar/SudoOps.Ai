from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import AlertViewSet, ServiceViewSet, summary

router = DefaultRouter()
router.register(r"services", ServiceViewSet, basename="service")
router.register(r"alerts", AlertViewSet, basename="alert")

urlpatterns = [path("summary/", summary, name="monitoring-summary"), *router.urls]
