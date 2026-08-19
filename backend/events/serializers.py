from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):

    class Meta:
        model = Event

        fields = [
            "id",
            "name",
            "event_type",
            "event_date",
            "start_time",
            "end_time",
            "guest_count",
            "budget",
            "venue_type",
            "location",
            "food_required",
            "catering_type",
            "decoration_required",
            "decoration_style",
            "photography_required",
            "music_required",
            "parking_required",
            "accommodation_required",
            "accessibility_required",
            "theme",
            "special_requirements",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]