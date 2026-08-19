from django.contrib import admin
from django.urls import include, path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [
    # Django Admin
    path(
        "admin/",
        admin.site.urls,
    ),

    # Authentication
    path(
        "api/accounts/",
        include("accounts.urls"),
    ),

    # JWT Login
    path(
        "api/accounts/login/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),

    # JWT Refresh
    path(
        "api/accounts/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),

    # Events
    path(
        "api/events/",
        include("events.urls"),
    ),

    # Planner
    path(
        "api/planner/",
        include("planner.urls"),
    ),

    # Maps / Venues
    path(
        "api/maps/",
        include("maps.urls"),
    ),
]