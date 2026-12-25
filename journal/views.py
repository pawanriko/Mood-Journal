"""API views. Every queryset is scoped to ``request.user`` — a user
can only ever see or change their own entries (per-user isolation is
also covered by tests). Auth is Django session auth + CSRF.
"""

import threading

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.core.cache import cache
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import MoodEntry
from .serializers import (
    LoginSerializer,
    MoodEntrySerializer,
    RegisterSerializer,
    UserSerializer,
)

User = get_user_model()


def _parse_month(value):
    """Parse a YYYY-MM query value; return (year, month) or None when
    the value is missing or malformed."""
    if not value:
        return None
    try:
        year, month = value.split("-")
        year, month = int(year), int(month)
    except ValueError:
        return None
    if not (1 <= month <= 12):
        return None
    return year, month


class MoodEntryViewSet(viewsets.ModelViewSet):
    """Entries, newest date first. POST upserts: logging a date that
    already has an entry updates it (200) instead of creating a
    second one (201)."""

    queryset = MoodEntry.objects.all()
    serializer_class = MoodEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = self.queryset.filter(user=self.request.user)
        month = self.request.query_params.get("month")
        if month:
            parsed = _parse_month(month)
            if parsed is None:
                return qs.none()
            year, month_num = parsed
            qs = qs.filter(date__year=year, date__month=month_num)
        return qs

    def create(self, request, *args, **kwargs):
        existing = MoodEntry.objects.filter(
            user=request.user, date=request.data.get("date")
        ).first()
        if existing is not None:
            serializer = self.get_serializer(
                existing, data=request.data, partial=True
            )
            serializer.is_valid(raise_exception=True)
            self.perform_update(serializer)
            return Response(serializer.data, status=status.HTTP_200_OK)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# ---------------------------------------------------------------------------
# Single-purpose endpoints (explicit paths, listed before the router so
# e.g. /entries/today/ can never be swallowed by the detail route)
# ---------------------------------------------------------------------------

class TodayEntryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        entry = get_object_or_404(
            MoodEntry, user=request.user, date=timezone.now().date()
        )
        return Response(MoodEntrySerializer(entry).data)


class StatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(services.user_stats(request.user))


class CalendarView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        month = request.query_params.get("month")
        parsed = _parse_month(month)
        if parsed is None:
            today = timezone.now().date()
            year, month_num = today.year, today.month
        else:
            year, month_num = parsed
        entries = MoodEntry.objects.filter(
            user=request.user, date__year=year, date__month=month_num
        ).values_list("date", "mood")
        return Response({d.isoformat(): m for d, m in entries})


# ---------------------------------------------------------------------------
# Auth (session + CSRF)
# ---------------------------------------------------------------------------

# Per-IP rate limits for the credential endpoints, mirroring Hivora's
# auth views: cache-backed fixed window, reserved before any password
# hashing/validation so concurrent requests share the limit. Only
# REMOTE_ADDR is trusted — client-supplied forwarding headers are not,
# as they are spoofable. (Behind Render's proxy REMOTE_ADDR may be a
# shared proxy address, which makes the limit stricter, never looser.)
_attempt_lock = threading.Lock()
LOGIN_ATTEMPTS = 10
SIGNUP_ATTEMPTS = 5
RATE_LIMIT_WINDOW_SECONDS = 60


def _reserve_attempt(key, limit):
    """Count one attempt against ``key``; True while within ``limit``
    attempts per window."""
    with _attempt_lock:
        if cache.add(key, 1, timeout=RATE_LIMIT_WINDOW_SECONDS):
            return True
        try:
            return cache.incr(key) <= limit
        except ValueError:  # Window expired between add() and incr().
            cache.set(key, 1, timeout=RATE_LIMIT_WINDOW_SECONDS)
            return True


def _rate_limited_response(action):
    return Response(
        {"detail": f"Too many {action} attempts. Try again in one minute."},
        status=status.HTTP_429_TOO_MANY_REQUESTS,
        headers={"Retry-After": str(RATE_LIMIT_WINDOW_SECONDS)},
    )


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
@ensure_csrf_cookie
def csrf_view(request):
    return Response({"detail": "CSRF cookie set."})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def signup_view(request):
    # Successful signups keep counting (no reset), so account-creation
    # spam stays bounded even when every attempt succeeds.
    key = "mood-signup:" + request.META.get("REMOTE_ADDR", "unknown")
    if not _reserve_attempt(key, SIGNUP_ATTEMPTS):
        return _rate_limited_response("signup")
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    login(request, user)
    return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    key = "mood-login:" + request.META.get("REMOTE_ADDR", "unknown")
    if not _reserve_attempt(key, LOGIN_ATTEMPTS):
        return _rate_limited_response("login")
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = authenticate(
        request,
        username=serializer.validated_data["username"],
        password=serializer.validated_data["password"],
    )
    if user is None:
        return Response(
            {"detail": "Invalid username or password."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    # A successful login clears the counter, so a legitimate user who
    # mistyped a few times is not locked out afterwards.
    cache.delete(key)
    login(request, user)
    return Response(UserSerializer(user).data)


@api_view(["POST"])
def logout_view(request):
    logout(request)
    return Response({"detail": "Logged out."})


@api_view(["GET"])
def me_view(request):
    return Response(UserSerializer(request.user).data)
