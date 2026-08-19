from django.urls import path

from .views import (
    EventPlanListCreateView,
    EventPlanDetailView,
)


urlpatterns = [
    path(
        "",
        EventPlanListCreateView.as_view(),
        name="planner-list",
    ),
    path(
        "<int:pk>/",
        EventPlanDetailView.as_view(),
        name="planner-detail",
    ),
]
