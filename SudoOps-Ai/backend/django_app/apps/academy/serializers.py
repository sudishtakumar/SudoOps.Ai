from rest_framework import serializers

from .models import (
    Assignment, Certificate, Course, Document, Enrollment, LearningPath, Lesson,
    LessonProgress, Project, Quiz, QuizAttempt, QuizQuestion, StudyGoal, Video,
)


class LearningPathSerializer(serializers.ModelSerializer):
    # Annotated in the viewset queryset (published courses only)
    courses_count = serializers.IntegerField(read_only=True)
    hours = serializers.SerializerMethodField()

    class Meta:
        model = LearningPath
        fields = ["id", "title", "slug", "description", "color", "level", "courses_count", "hours"]

    def get_hours(self, obj):
        return round(getattr(obj, "total_hours", None) or 0, 1)


class CourseSerializer(serializers.ModelSerializer):
    lessons_count = serializers.IntegerField(read_only=True)
    enrollment_open = serializers.BooleanField(read_only=True)

    class Meta:
        model = Course
        fields = ["id", "path", "title", "slug", "description", "level", "color", "hours",
                  "lessons_count", "launched_at", "enrollment_closes_at", "enrollment_open"]


class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ["id", "course", "title", "kind", "duration_seconds", "order", "content"]


class VideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Video
        fields = ["id", "title", "url", "duration_seconds", "thumbnail_url", "instructor", "lesson"]


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ["id", "title", "file_url", "file_type", "pages", "size_bytes", "lesson"]


class QuizQuestionSerializer(serializers.ModelSerializer):
    """Public view of a question — never includes the correct answer."""

    class Meta:
        model = QuizQuestion
        fields = ["id", "prompt", "choices", "order"]


class QuizSerializer(serializers.ModelSerializer):
    questions = QuizQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ["id", "title", "time_limit_minutes", "passing_score", "difficulty", "lesson", "questions"]


class QuizAttemptInputSerializer(serializers.Serializer):
    answers = serializers.ListField(child=serializers.IntegerField(allow_null=True), allow_empty=True)


class QuizAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizAttempt
        fields = ["id", "quiz", "answers", "score", "passed", "started_at", "finished_at"]


class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = ["id", "course", "title", "instructions", "due_days", "order"]


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ["id", "title", "description", "tech_stack", "hours", "color"]


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ["id", "course", "enrolled_at", "completed_at"]
        read_only_fields = fields


class LessonProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonProgress
        fields = ["id", "lesson", "status", "seconds_watched", "completed_at", "updated_at"]
        read_only_fields = ["id", "updated_at"]

    def validate_seconds_watched(self, value):
        if value < 0:
            raise serializers.ValidationError("Must be zero or more.")
        return value


class CertificateSerializer(serializers.ModelSerializer):
    course_title = serializers.SerializerMethodField()
    path_title = serializers.SerializerMethodField()

    class Meta:
        model = Certificate
        fields = ["id", "title", "course_title", "path_title", "hours", "instructor",
                  "verification_code", "issued_at"]

    def get_course_title(self, obj):
        return obj.course.title if obj.course_id else ""

    def get_path_title(self, obj):
        if obj.path_id:
            return obj.path.title
        if obj.course_id and obj.course.path_id:
            return obj.course.path.title
        return ""


class StudyGoalSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyGoal
        fields = ["id", "title", "target_pct", "current_pct", "color", "due_date"]

    def validate(self, attrs):
        for field in ("target_pct", "current_pct"):
            if field in attrs and not 0 <= attrs[field] <= 100:
                raise serializers.ValidationError({field: "Must be between 0 and 100."})
        return attrs
