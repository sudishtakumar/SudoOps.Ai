import uuid

from django.db import models


class ContactMessage(models.Model):
    INQUIRIES = [("sales", "Sales & pricing"), ("support", "Technical support"), ("partnership", "Partnership"),
                 ("press", "Press & media"), ("careers", "Careers & hiring"), ("other", "Something else")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=80)
    email = models.EmailField()
    company = models.CharField(max_length=120, blank=True)
    inquiry = models.CharField(max_length=20, choices=INQUIRIES, default="other")
    message = models.TextField()
    handled = models.BooleanField(default=False, db_index=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} — {self.get_inquiry_display()}"
