from django.conf import settings
from django.db import models


class Event(models.Model):

    class EventType(models.TextChoices):
        WEDDING = "WEDDING", "Wedding"
        BIRTHDAY = "BIRTHDAY", "Birthday"
        CORPORATE = "CORPORATE", "Corporate Event"
        CONFERENCE = "CONFERENCE", "Conference"
        PARTY = "PARTY", "Party"
        ENGAGEMENT = "ENGAGEMENT", "Engagement"
        REUNION = "REUNION", "Family Reunion"
        OTHER = "OTHER", "Other"

    class VenueType(models.TextChoices):
        INDOOR = "INDOOR", "Indoor"
        OUTDOOR = "OUTDOOR", "Outdoor"
        BOTH = "BOTH", "Indoor & Outdoor"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="events",
    )

    name = models.CharField(max_length=200)

    event_type = models.CharField(
        max_length=30,
        choices=EventType.choices,
    )

    event_date = models.DateField()

    start_time = models.TimeField()

    end_time = models.TimeField(
        null=True,
        blank=True,
    )

    guest_count = models.PositiveIntegerField()

    budget = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )

    venue_type = models.CharField(
        max_length=20,
        choices=VenueType.choices,
        default=VenueType.INDOOR,
    )

    location = models.CharField(
        max_length=255,
    )

    food_required = models.BooleanField(
        default=False,
    )

    catering_type = models.CharField(
        max_length=100,
        blank=True,
    )

    decoration_required = models.BooleanField(
        default=False,
    )

    decoration_style = models.CharField(
        max_length=150,
        blank=True,
    )

    photography_required = models.BooleanField(
        default=False,
    )

    music_required = models.BooleanField(
        default=False,
    )

    parking_required = models.BooleanField(
        default=False,
    )

    accommodation_required = models.BooleanField(
        default=False,
    )

    accessibility_required = models.BooleanField(
        default=False,
    )

    theme = models.CharField(
        max_length=150,
        blank=True,
    )

    special_requirements = models.TextField(
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    updated_at = models.DateTimeField(
        auto_now=True,
    )

    def __str__(self):
        return f"{self.name} - {self.event_type}"