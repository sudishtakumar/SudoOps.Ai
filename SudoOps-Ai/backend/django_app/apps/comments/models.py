import uuid

from django.db import models


class ProfileComment(models.Model):
    """A visitor's comment on a team member's profile page. Hidden until approved in admin."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    member_slug = models.SlugField(max_length=64, db_index=True)
    name = models.CharField(max_length=80)
    email = models.EmailField()
    body = models.TextField()
    approved = models.BooleanField(default=False, db_index=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} on {self.member_slug}"
