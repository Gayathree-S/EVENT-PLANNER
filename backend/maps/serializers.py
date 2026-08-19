from rest_framework import serializers

from .models import Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = [
            "id",
            "event",
            "name",
            "category",
            "latitude",
            "longitude",
            "address",
            "phone",
            "website",
            "distance_km",
            "description",
            "source",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
        ]