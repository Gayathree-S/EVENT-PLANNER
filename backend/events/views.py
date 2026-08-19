from rest_framework import generics

from .models import Event
from .serializers import EventSerializer


class EventListCreateView(generics.ListCreateAPIView):

    serializer_class = EventSerializer

    def get_queryset(self):
        return Event.objects.filter(
            user=self.request.user
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user
        )


class EventDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = EventSerializer

    def get_queryset(self):
        return Event.objects.filter(
            user=self.request.user
        )