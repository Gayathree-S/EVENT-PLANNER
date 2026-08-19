from django.contrib import admin

from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "event_type",
        "user",
        "event_date",
        "guest_count",
        "budget",
        "created_at",
    )

    list_filter = (
        "event_type",
        "event_date",
        "venue_type",
    )

    search_fields = (
        "name",
        "location",
        "user__username",
        "user__email",
    )