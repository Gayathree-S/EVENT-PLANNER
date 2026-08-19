from decimal import Decimal
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from events.models import Event

from .models import Venue
from .serializers import VenueSerializer
from .services import sync_venues_for_event


class VenueListCreateView(generics.ListCreateAPIView):
    serializer_class = VenueSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Venue.objects.filter(event__user=self.request.user).order_by("-created_at")
        event_id = self.request.query_params.get("event")
        if event_id:
            queryset = queryset.filter(event_id=event_id)
        return queryset

    def create(self, request, *args, **kwargs):
        event_id = request.data.get("event")
        if not event_id:
            return Response({"event": ["This field is required."]}, status=status.HTTP_400_BAD_REQUEST)

        try:
            event = Event.objects.get(id=event_id, user=request.user)
        except Event.DoesNotExist:
            return Response({"event": ["Event not found."]}, status=status.HTTP_404_NOT_FOUND)

        manual_venues = request.data.get("venues")
        if manual_venues and isinstance(manual_venues, list):
            saved_venues = []
            for item in manual_venues:
                lat = Decimal(str(item.get("latitude") or item.get("lat") or 0))
                lon = Decimal(str(item.get("longitude") or item.get("lon") or 0))
                venue, created = Venue.objects.update_or_create(
                    event=event,
                    name=item.get("name"),
                    defaults={
                        "category": item.get("category") or "venue",
                        "latitude": lat,
                        "longitude": lon,
                        "address": item.get("address") or item.get("addr:street") or "",
                        "phone": item.get("phone") or "",
                        "website": item.get("website") or "",
                        "distance_km": item.get("distance_km"),
                        "source": item.get("source") or "overpass_manual",
                        "description": item.get("description") or "",
                    },
                )
                saved_venues.append(venue)
            serializer = self.get_serializer(Venue.objects.filter(event=event).order_by("-created_at"), many=True)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        sync_venues_for_event(event, request.data.get("location"))
        serializer = self.get_serializer(Venue.objects.filter(event=event).order_by("-created_at"), many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class VenueDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = VenueSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Venue.objects.filter(event__user=self.request.user)
