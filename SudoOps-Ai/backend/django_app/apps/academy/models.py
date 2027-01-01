"""
Academy — learning paths, courses, lessons and per-user progress.

Fields mirror the existing academy_* tables column for column (UUID primary
keys stored as char(32) on SQLite, integer auto ids where the table has them).
"""
import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone

LEVELS = [("Beginner", "Beginner"), ("Intermediate", "Intermediate"), ("Advanced", "Advanced")]


class LearningPath(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=140, unique=True)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    color = models.CharField(max_length=8, default="#6366f1")
    level = models.CharField(max_length=16, choices=LEVELS, default="Beginner")
    order = models.IntegerField(default=0)
    is_published = models.BooleanField(default=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title


class Course(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    description = models.TextField(blank=True)
    level = models.CharField(max_length=16, choices=LEVELS, default="Beginner")
    color = models.CharField(max_length=8, default="#6366f1")
    hours = models.FloatField(default=0)
    order = models.IntegerField(default=0)
    is_published = models.BooleanField(default=True)
    path = models.ForeignKey(LearningPath, null=True, blank=True, on_delete=models.SET_NULL, related_name="courses")
    enrollment_closes_at = models.DateTimeField(null=True, blank=True)
    launched_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title

    @property
    def enrollment_open(self) -> bool:
        return self.enrollment_closes_at is None or self.enrollment_closes_at > timezone.now()


class Lesson(models.Model):
    KINDS = [("video", "Video"), ("doc", "Document"), ("quiz", "Quiz"),
             ("assignment", "Assignment"), ("project", "Project")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    kind = models.CharField(max_length=16, choices=KINDS, default="video")
    duration_seconds = models.IntegerField(default=0)
    content = models.TextField(blank=True)
    order = models.IntegerField(default=0)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="lessons")

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return f"{self.course} · {self.title}"


class Video(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    url = models.URLField()
    duration_seconds = models.IntegerField(default=0)
    thumbnail_url = models.URLField(blank=True)
    instructor = models.CharField(max_length=120, blank=True)
    lesson = models.OneToOneField(Lesson, null=True, blank=True, on_delete=models.SET_NULL, related_name="video")

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class Document(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    file_url = models.URLField()
    file_type = models.CharField(max_length=8, default="pdf")
    pages = models.IntegerField(default=0)
    size_bytes = models.BigIntegerField(default=0)
    lesson = models.ForeignKey(Lesson, null=True, blank=True, on_delete=models.SET_NULL, related_name="documents")

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class Quiz(models.Model):
    DIFFICULTIES = [("Easy", "Easy"), ("Medium", "Medium"), ("Hard", "Hard")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    time_limit_minutes = models.IntegerField(default=15)
    passing_score = models.IntegerField(default=70)
    difficulty = models.CharField(max_length=8, choices=DIFFICULTIES, default="Medium")
    lesson = models.ForeignKey(Lesson, null=True, blank=True, on_delete=models.SET_NULL, related_name="quizzes")

    class Meta:
        ordering = ["title"]
        verbose_name_plural = "quizzes"

    def __str__(self):
        return self.title


class QuizQuestion(models.Model):
    prompt = models.TextField()
    choices = models.JSONField(default=list)
    correct_index = models.IntegerField(default=0)
    order = models.IntegerField(default=0)
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="questions")

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.prompt[:60]


class QuizAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    answers = models.JSONField(default=list)
    score = models.IntegerField(default=0)
    passed = models.BooleanField(default=False)
    started_at = models.DateTimeField(default=timezone.now)
    finished_at = models.DateTimeField(null=True, blank=True)
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="attempts")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="academy_quiz_attempts")

    class Meta:
        ordering = ["-started_at"]


class Assignment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    instructions = models.TextField(blank=True)
    due_days = models.IntegerField(default=7)
    order = models.IntegerField(default=0)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="assignments")

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title


class AssignmentSubmission(models.Model):
    STATUSES = [("draft", "Draft"), ("submitted", "Submitted"), ("graded", "Graded")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    status = models.CharField(max_length=16, choices=STATUSES, default="draft")
    content = models.TextField(blank=True)
    grade = models.CharField(max_length=4, blank=True)
    feedback = models.TextField(blank=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    assignment = models.ForeignKey(Assignment, on_delete=models.CASCADE, related_name="submissions")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="academy_assignment_submissions")


class Project(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    tech_stack = models.JSONField(default=list)
    hours = models.IntegerField(default=0)
    color = models.CharField(max_length=8, default="#6366f1")

    class Meta:
        ordering = ["title"]

    def __str__(self):
        return self.title


class Enrollment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="enrollments")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="academy_enrollments")

    class Meta:
        unique_together = [("user", "course")]
        ordering = ["-enrolled_at"]

    def __str__(self):
        return f"{self.user} → {self.course}"


class LessonProgress(models.Model):
    STATUSES = [("not_started", "Not started"), ("in_progress", "In progress"), ("completed", "Completed")]

    status = models.CharField(max_length=16, choices=STATUSES, default="not_started")
    seconds_watched = models.IntegerField(default=0)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name="progress")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="academy_progress")

    class Meta:
        unique_together = [("user", "lesson")]
        ordering = ["-updated_at"]
        verbose_name_plural = "lesson progress"


class Certificate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    hours = models.IntegerField(default=0)
    instructor = models.CharField(max_length=120, blank=True)
    verification_code = models.CharField(max_length=32, unique=True)
    issued_at = models.DateTimeField(auto_now_add=True)
    course = models.ForeignKey(Course, null=True, blank=True, on_delete=models.SET_NULL, related_name="certificates")
    path = models.ForeignKey(LearningPath, null=True, blank=True, on_delete=models.SET_NULL,
                             related_name="certificates")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="academy_certificates")

    class Meta:
        ordering = ["-issued_at"]

    def __str__(self):
        return f"{self.title} ({self.verification_code})"


class StudyGoal(models.Model):
    title = models.CharField(max_length=200)
    target_pct = models.IntegerField(default=100)
    current_pct = models.IntegerField(default=0)
    color = models.CharField(max_length=8, default="#6366f1")
    due_date = models.DateField(null=True, blank=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="academy_goals")

    class Meta:
        ordering = ["due_date", "id"]

    def __str__(self):
        return self.title
