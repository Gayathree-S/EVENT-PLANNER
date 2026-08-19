from django.db import models
from events.models import Event


class Venue(models.Model):

    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="venues",
        null=True,
        blank=True,
    )

    name = models.CharField(max_length=255)

    category = models.CharField(max_length=100)

    latitude = models.DecimalField(
        max_digits=10,
        decimal_places=7,
    )

    longitude = models.DecimalField(
        max_digits=10,
        decimal_places=7,
    )

    address = models.TextField(blank=True)

    phone = models.CharField(
        max_length=50,
        blank=True,
    )

    website = models.URLField(blank=True)

    distance_km = models.FloatField(
        null=True,
        blank=True,
    )

    description = models.TextField(
        blank=True,
        default="",
    )

    source = models.CharField(
        max_length=50,
        default="overpass",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return self.name