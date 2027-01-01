from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("paths", views.LearningPathViewSet, basename="academy-path")
router.register("courses", views.CourseViewSet, basename="academy-course")
router.register("lessons", views.LessonViewSet, basename="academy-lesson")
router.register("videos", views.VideoViewSet, basename="academy-video")
router.register("documents", views.DocumentViewSet, basename="academy-document")
router.register("quizzes", views.QuizViewSet, basename="academy-quiz")
router.register("assignments", views.AssignmentViewSet, basename="academy-assignment")
router.register("projects", views.ProjectViewSet, basename="academy-project")
router.register("enrollments", views.EnrollmentViewSet, basename="academy-enrollment")
router.register("progress", views.LessonProgressViewSet, basename="academy-progress")
router.register("certificates", views.CertificateViewSet, basename="academy-certificate")
router.register("goals", views.StudyGoalViewSet, basename="academy-goal")

urlpatterns = [
    path("dashboard/", views.DashboardView.as_view(), name="academy-dashboard"),
    *router.urls,
]
