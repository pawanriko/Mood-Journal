"""
Django settings for the Mood Journal backend.

Same shape as the Personal Finance Dashboard (~/workspace/projects/
personal-finance-dashboard/): Django 5.2 + DRF, session auth + CSRF,
WhiteNoise serving the built React SPA from a single domain.

Secrets come from environment variables only. DATABASE_URL (a
postgres:// URL, e.g. Neon) switches the database to PostgreSQL via
dj-database-url; when it is empty the project uses a local SQLite file.
"""

import os
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

# Fail closed: DEBUG is off unless explicitly opted in for local dev
# (DJANGO_DEBUG=true), and there is no usable SECRET_KEY fallback in
# production — a missing DJANGO_SECRET_KEY with DEBUG off is a hard
# startup error rather than silently signing sessions with a known key.
DEBUG = os.environ.get("DJANGO_DEBUG", "false").lower() in ("1", "true", "yes")

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "")
if not SECRET_KEY:
    if DEBUG:
        # Local development / tests only; never reachable when DEBUG is off.
        SECRET_KEY = "django-insecure-dev-only-change-me-in-production"
    else:
        raise ImproperlyConfigured(
            "DJANGO_SECRET_KEY must be set when DJANGO_DEBUG is false."
        )

ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")
    if h.strip()
]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "journal",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    # WhiteNoise serves the collected static files (incl. the built React
    # assets) in production; it must sit right after SecurityMiddleware.
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "moodjournal.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        # The built React SPA lives in frontend/dist; the root route in
        # moodjournal/urls.py serves its index.html when it exists.
        "DIRS": [BASE_DIR / "frontend" / "dist"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "moodjournal.wsgi.application"

# DATABASE_URL (Postgres, e.g. Neon pooled URL with ?sslmode=require)
# switches the DB; locally we keep SQLite. conn_max_age=0: no persistent
# connections, which the Neon pooler requires.
DATABASES = {
    "default": dj_database_url.config(
        default="sqlite:///" + str(BASE_DIR / "db.sqlite3"),
        conn_max_age=0,
    )
}

AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]

LANGUAGE_CODE = "en-us"

# Dates and times are stored in UTC; the app's display timezone is IST.
TIME_ZONE = "Asia/Kolkata"
USE_TZ = True

USE_I18N = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

# Everything Vite emits into frontend/dist (JS/CSS under assets/, plus
# files from frontend/public/) is collected into STATIC_ROOT and served
# by WhiteNoise with hashed names + compression. The guard keeps
# collectstatic working before the frontend has been built.
STATICFILES_DIRS = (
    [BASE_DIR / "frontend" / "dist"]
    if (BASE_DIR / "frontend" / "dist").is_dir()
    else []
)

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}

# Render terminates TLS at its proxy and forwards the scheme in
# X-Forwarded-Proto; without this Django thinks requests are plain HTTP
# and Secure cookies / is_secure() break.
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# --- Django REST Framework -------------------------------------------------
# Auth is Django session auth + CSRF: no long-lived tokens are stored in
# browser storage.
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 50,
    # Generous ceiling against API abuse; the frontend does not poll, so
    # normal use stays far below this. Login/signup have their own much
    # stricter per-IP limits in journal/views.py. UserRateThrottle keys
    # anonymous requests by IP and authenticated ones by user.
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {"user": "300/min"},
}

# Cache backs the login/signup rate limiter (journal/views.py) and DRF
# throttling. LocMem is per-process, which matches the single gunicorn
# worker on Render Free; move to a shared cache (e.g. Redis) before
# running multiple workers, or each worker gets its own counters.
CACHES = {
    "default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}
}

# Session/CSRF cookies: the browser (React) reads the csrftoken cookie and
# sends it back as the X-CSRFToken header, so CSRF_COOKIE_HTTPONLY stays
# False while the session cookie itself stays HttpOnly.
CSRF_COOKIE_HTTPONLY = False
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SAMESITE = "Lax"
CSRF_TRUSTED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        "DJANGO_CSRF_TRUSTED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if o.strip()
]
if not DEBUG:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # Render terminates TLS and forwards the scheme via
    # SECURE_PROXY_SSL_HEADER (above), so Django can safely force HTTPS
    # and tell browsers to stick to it. HSTS starts short (1 hour) with
    # no subdomains/preload; raise SECURE_HSTS_SECONDS once HTTPS is
    # confirmed stable in production.
    SECURE_SSL_REDIRECT = True
    SECURE_HSTS_SECONDS = 3600
    SECURE_HSTS_INCLUDE_SUBDOMAINS = False
    SECURE_HSTS_PRELOAD = False

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {"class": "logging.StreamHandler"},
    },
    "root": {"handlers": ["console"], "level": "INFO"},
}
