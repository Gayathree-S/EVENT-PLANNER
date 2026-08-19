from django.db import models
from events.models import Event


class EventPlan(models.Model):

    event = models.OneToOneField(
        Event,
        on_delete=models.CASCADE,
        related_name="plan",
    )

    summary = models.TextField()

    schedule = models.JSONField(
        default=list,
        blank=True,
    )

    budget_breakdown = models.JSONField(
        default=dict,
        blank=True,
    )

    recommendations = models.JSONField(
        default=list,
        blank=True,
    )

    plan_source = models.CharField(
        max_length=100,
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"Plan for {self.event.name}"
