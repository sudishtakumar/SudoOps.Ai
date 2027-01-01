"""
Seed (or refresh) the Academy catalog — safe to run any number of times.

    python manage.py seed_academy

Paths and courses are matched by slug, lessons by (course, order), projects by
title. Existing rows get their catalog fields refreshed; launch and
enrollment-close dates are only set when a course is first created, so an
admin's edits to those dates survive a re-seed. User data (enrollments,
progress, certificates) is never touched.
"""
import uuid
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.academy import seed_data
from apps.academy.models import Course, LearningPath, Lesson, Project


def _upsert(model, lookup, fields, new_id):
    """update_or_create, but a newly created row keeps the seed's fixed id."""
    obj = model.objects.filter(**lookup).first()
    if obj is None:
        return model.objects.create(id=uuid.UUID(new_id), **lookup, **fields), True
    for name, value in fields.items():
        setattr(obj, name, value)
    obj.save()
    return obj, False


class Command(BaseCommand):
    help = "Seed the Academy catalog (learning paths, courses, lessons, projects). Idempotent."

    @transaction.atomic
    def handle(self, *args, **options):
        now = timezone.now()
        created = {"paths": 0, "courses": 0, "lessons": 0, "projects": 0}

        paths = {}
        for p in seed_data.PATHS:
            fields = {k: p[k] for k in ("title", "description", "color", "level", "order")}
            fields["is_published"] = True
            obj, new = _upsert(LearningPath, {"slug": p["slug"]}, fields, p["id"])
            paths[p["slug"]] = obj
            created["paths"] += new

        for c in seed_data.COURSES:
            fields = {k: c[k] for k in ("title", "description", "level", "color", "hours", "order")}
            fields.update(is_published=True, path=paths.get(c["path"]))
            course = Course.objects.filter(slug=c["slug"]).first()
            if course is None:
                if c["launched_days_ago"] is not None:
                    fields["launched_at"] = now - timedelta(days=c["launched_days_ago"])
                if c["closes_in_days"] is not None:
                    fields["enrollment_closes_at"] = now + timedelta(days=c["closes_in_days"])
            course, new = _upsert(Course, {"slug": c["slug"]}, fields, c["id"])
            created["courses"] += new

            ids = seed_data.LESSON_IDS.get(c["slug"], [])
            for i, lesson in enumerate(seed_data.LESSON_OUTLINE):
                lfields = {
                    "title": lesson["title"].format(course=course.title),
                    "kind": lesson["kind"],
                    "duration_seconds": lesson["duration_seconds"],
                }
                existing = Lesson.objects.filter(course=course, order=lesson["order"]).first()
                if existing is None:
                    Lesson.objects.create(
                        id=uuid.UUID(ids[i]) if i < len(ids) else uuid.uuid4(),
                        course=course, order=lesson["order"], content=lesson["content"], **lfields,
                    )
                    created["lessons"] += 1
                else:
                    for name, value in lfields.items():
                        setattr(existing, name, value)
                    existing.save()

        for p in seed_data.PROJECTS:
            fields = {k: p[k] for k in ("description", "tech_stack", "hours", "color")}
            _, new = _upsert(Project, {"title": p["title"]}, fields, p["id"])
            created["projects"] += new

        self.stdout.write(self.style.SUCCESS(
            "Academy seeded — new: {paths} paths, {courses} courses, {lessons} lessons, {projects} projects "
            "(totals: {tp} paths, {tc} courses, {tl} lessons, {tj} projects)".format(
                **created,
                tp=LearningPath.objects.count(), tc=Course.objects.count(),
                tl=Lesson.objects.count(), tj=Project.objects.count(),
            )
        ))
