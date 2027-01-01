from django.contrib import admin

from .models import (
    Assignment, AssignmentSubmission, Certificate, Course, Document, Enrollment,
    LearningPath, Lesson, LessonProgress, Project, Quiz, QuizAttempt, QuizQuestion,
    StudyGoal, Video,
)


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 0
    fields = ["order", "title", "kind", "duration_seconds"]


class QuizQuestionInline(admin.TabularInline):
    model = QuizQuestion
    extra = 0


@admin.register(LearningPath)
class LearningPathAdmin(admin.ModelAdmin):
    list_display = ["title", "level", "order", "is_published"]
    list_editable = ["order", "is_published"]
    prepopulated_fields = {"slug": ("title",)}


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ["title", "path", "level", "hours", "order", "is_published", "launched_at", "enrollment_closes_at"]
    list_filter = ["is_published", "level", "path"]
    search_fields = ["title", "description"]
    prepopulated_fields = {"slug": ("title",)}
    inlines = [LessonInline]


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "kind", "order", "duration_seconds"]
    list_filter = ["kind", "course"]
    search_fields = ["title"]


@admin.register(Video)
class VideoAdmin(admin.ModelAdmin):
    list_display = ["title", "instructor", "duration_seconds", "lesson"]
    search_fields = ["title", "instructor"]


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ["title", "file_type", "pages", "size_bytes", "lesson"]
    list_filter = ["file_type"]


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ["title", "difficulty", "passing_score", "time_limit_minutes", "lesson"]
    list_filter = ["difficulty"]
    inlines = [QuizQuestionInline]


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ["quiz", "user", "score", "passed", "started_at"]
    list_filter = ["passed"]


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    list_display = ["title", "course", "due_days", "order"]
    list_filter = ["course"]


@admin.register(AssignmentSubmission)
class AssignmentSubmissionAdmin(admin.ModelAdmin):
    list_display = ["assignment", "user", "status", "grade", "submitted_at"]
    list_filter = ["status"]


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ["title", "hours", "color"]


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ["user", "course", "enrolled_at", "completed_at"]
    list_filter = ["course"]


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ["user", "lesson", "status", "seconds_watched", "updated_at"]
    list_filter = ["status"]


@admin.register(Certificate)
class CertificateAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "verification_code", "hours", "issued_at"]
    search_fields = ["title", "verification_code"]


@admin.register(StudyGoal)
class StudyGoalAdmin(admin.ModelAdmin):
    list_display = ["title", "user", "current_pct", "target_pct", "due_date"]
