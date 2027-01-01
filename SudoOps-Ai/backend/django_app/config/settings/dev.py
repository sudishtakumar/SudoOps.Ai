from .base import *  # noqa: F401,F403

DEBUG = True
ALLOWED_HOSTS = ["*"]

# SQLite fallback for zero-setup dev
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
    }
}

# In-memory cache and eager Celery so tests don't need Redis
CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

# Real email (Gmail SMTP) once EMAIL_HOST_PASSWORD is set in .env; until then it's printed here
EMAIL_BACKEND = ("django.core.mail.backends.smtp.EmailBackend" if EMAIL_HOST_PASSWORD  # noqa: F405
                 else "django.core.mail.backends.console.EmailBackend")

# Until TWOFACTOR_API_KEY is set, echo mobile OTP codes in the API response as `dev_code`
SMS_DEV_ECHO = True
# While email still goes to the console, echo email OTP codes the same way
EMAIL_OTP_DEV_ECHO = True
