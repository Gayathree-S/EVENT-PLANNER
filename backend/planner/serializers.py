from rest_framework import serializers
from .models import EventPlan


class EventPlanSerializer(serializers.ModelSerializer):
    event_name = serializers.CharField(
        source="event.name",
        read_only=True
    )

    class Meta:
        model = EventPlan
        fields = [
            "id",
            "event",
            "event_name",
            "summary",
            "schedule",
            "budget_breakdown",
            "recommendations",
            "plan_source",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]
