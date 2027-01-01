import uuid

from django.db import transaction
from django.db.models import Count, Q, Sum
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Assignment, Certificate, Course, Document, Enrollment, LearningPath, Lesson,
    LessonProgress, Project, Quiz, QuizAttempt, StudyGoal, Video,
)
from .serializers import (
    AssignmentSerializer, CertificateSerializer, CourseSerializer, DocumentSerializer,
    EnrollmentSerializer, LearningPathSerializer, LessonProgressSerializer, LessonSerializer,
    ProjectSerializer, QuizAttemptInputSerializer, QuizAttemptSerializer, QuizSerializer,
    StudyGoalSerializer, VideoSerializer,
)

CERTIFICATE_INSTRUCTOR = "SudoOps AI Academy"


class UnpaginatedMixin:
    """The Academy UI loads whole catalogs at once — return plain arrays."""
    pagination_class = None


# ═════ Dashboard ═════

class DashboardView(APIView):
    def get(self, request):
        user = request.user
        seconds = LessonProgress.objects.filter(user=user).aggregate(s=Sum("seconds_watched"))["s"] or 0
        return Response({
            "enrolled_courses": Enrollment.objects.filter(user=user).count(),
            "learning_hours": round(seconds / 3600, 1),
            "certificates": Certificate.objects.filter(user=user).count(),
        })


# ═════ Catalog (read-only) ═════

class LearningPathViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = LearningPathSerializer
    search_fields = ["title", "description"]

    def get_queryset(self):
        published = Q(courses__is_published=True)
        return (LearningPath.objects.filter(is_published=True)
                .annotate(courses_count=Count("courses", filter=published),
                          total_hours=Sum("courses__hours", filter=published))
                .order_by("order", "title"))


class CourseViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = CourseSerializer
    search_fields = ["title", "description"]

    def get_queryset(self):
        qs = (Course.objects.filter(is_published=True)
              .annotate(lessons_count=Count("lessons"))
              .order_by("order", "title"))
        path = self.request.query_params.get("path")
        if path:
            qs = qs.filter(path_id=path)
        return qs

    @action(detail=True, methods=["post"])
    def enroll(self, request, pk=None):
        course = self.get_object()
        existing = Enrollment.objects.filter(user=request.user, course=course).first()
        if existing:
            return Response(EnrollmentSerializer(existing).data, status=status.HTTP_200_OK)
        if not course.enrollment_open:
            return Response({"detail": "Enrollment for this course has closed."},
                            status=status.HTTP_400_BAD_REQUEST)
        enrollment, created = Enrollment.objects.get_or_create(user=request.user, course=course)
        return Response(EnrollmentSerializer(enrollment).data,
                        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class LessonViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = LessonSerializer

    def get_queryset(self):
        qs = Lesson.objects.filter(course__is_published=True).order_by("course__order", "order", "title")
        course = self.request.query_params.get("course")
        if course:
            qs = qs.filter(course_id=course)
        return qs


class VideoViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Video.objects.all().order_by("title")
    serializer_class = VideoSerializer


class DocumentViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Document.objects.all().order_by("title")
    serializer_class = DocumentSerializer


class QuizViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Quiz.objects.prefetch_related("questions").order_by("title")
    serializer_class = QuizSerializer

    @action(detail=True, methods=["post"])
    def attempt(self, request, pk=None):
        """Score a set of answers (one choice index per question, in question order)."""
        quiz = self.get_object()
        data = QuizAttemptInputSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        answers = data.validated_data["answers"]

        questions = list(quiz.questions.all())
        correct = sum(1 for q, a in zip(questions, answers) if a is not None and a == q.correct_index)
        total = len(questions)
        score = round(correct / total * 100) if total else 0

        attempt = QuizAttempt.objects.create(
            quiz=quiz, user=request.user, answers=answers, score=score,
            passed=score >= quiz.passing_score, finished_at=timezone.now(),
        )
        body = QuizAttemptSerializer(attempt).data
        body.update({"correct": correct, "total": total})
        return Response(body, status=status.HTTP_201_CREATED)


class AssignmentViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = AssignmentSerializer

    def get_queryset(self):
        qs = Assignment.objects.filter(course__is_published=True).order_by("course__order", "order")
        course = self.request.query_params.get("course")
        if course:
            qs = qs.filter(course_id=course)
        return qs


class ProjectViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Project.objects.all().order_by("title")
    serializer_class = ProjectSerializer


# ═════ Per-user data ═════

class EnrollmentViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = EnrollmentSerializer

    def get_queryset(self):
        return Enrollment.objects.filter(user=self.request.user).order_by("-enrolled_at")


def complete_course_if_done(user, lesson):
    """When every lesson of an enrolled course is completed, close the
    enrollment and issue a certificate (once per user + course)."""
    course = lesson.course
    enrollment = Enrollment.objects.filter(user=user, course=course).first()
    if not enrollment:
        return
    total = course.lessons.count()
    done = LessonProgress.objects.filter(user=user, lesson__course=course, status="completed").count()
    if not total or done < total:
        return
    if not enrollment.completed_at:
        enrollment.completed_at = timezone.now()
        enrollment.save(update_fields=["completed_at"])
    if not Certificate.objects.filter(user=user, course=course).exists():
        Certificate.objects.create(
            user=user, course=course, path=course.path,
            title=course.title, hours=round(course.hours),
            instructor=CERTIFICATE_INSTRUCTOR,
            verification_code=uuid.uuid4().hex[:12].upper(),
        )


class LessonProgressViewSet(UnpaginatedMixin, viewsets.ModelViewSet):
    serializer_class = LessonProgressSerializer

    def get_queryset(self):
        qs = LessonProgress.objects.filter(user=self.request.user).select_related("lesson")
        course = self.request.query_params.get("course")
        if course:
            qs = qs.filter(lesson__course_id=course)
        return qs

    @staticmethod
    def _stamp(validated):
        """Keep completed_at consistent with the status."""
        status_ = validated.get("status")
        if status_ == "completed" and not validated.get("completed_at"):
            validated["completed_at"] = timezone.now()
        elif status_ and status_ != "completed":
            validated["completed_at"] = None

    def create(self, request, *args, **kwargs):
        # One row per (user, lesson): a second POST for the same lesson updates it
        try:
            lesson_id = uuid.UUID(str(request.data.get("lesson")))
        except ValueError:
            lesson_id = None   # the serializer reports the bad/missing lesson
        existing = self.get_queryset().filter(lesson_id=lesson_id).first() if lesson_id else None
        serializer = self.get_serializer(existing, data=request.data, partial=bool(existing))
        serializer.is_valid(raise_exception=True)
        self._stamp(serializer.validated_data)
        with transaction.atomic():
            progress = serializer.save(user=request.user)
            if progress.status == "completed":
                complete_course_if_done(request.user, progress.lesson)
        return Response(self.get_serializer(progress).data,
                        status=status.HTTP_200_OK if existing else status.HTTP_201_CREATED)

    def perform_update(self, serializer):
        self._stamp(serializer.validated_data)
        with transaction.atomic():
            progress = serializer.save(user=self.request.user)
            if progress.status == "completed":
                complete_course_if_done(self.request.user, progress.lesson)


class CertificateViewSet(UnpaginatedMixin, viewsets.ReadOnlyModelViewSet):
    serializer_class = CertificateSerializer

    def get_queryset(self):
        return (Certificate.objects.filter(user=self.request.user)
                .select_related("course__path", "path").order_by("-issued_at"))


class StudyGoalViewSet(UnpaginatedMixin, viewsets.ModelViewSet):
    serializer_class = StudyGoalSerializer

    def get_queryset(self):
        return StudyGoal.objects.filter(user=self.request.user).order_by("due_date", "id")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
