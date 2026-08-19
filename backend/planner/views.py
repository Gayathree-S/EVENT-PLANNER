from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from events.models import Event

from .models import EventPlan
from .serializers import EventPlanSerializer
from .services import create_or_update_plan


class EventPlanListCreateView(generics.ListCreateAPIView):
    serializer_class = EventPlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return EventPlan.objects.filter(
            event__user=self.request.user
        ).select_related("event")

    def create(self, request, *args, **kwargs):
        event_id = request.data.get("event")
        if not event_id:
            return Response({"event": ["This field is required."]}, status=status.HTTP_400_BAD_REQUEST)

        try:
            event = Event.objects.get(id=event_id, user=request.user)
        except Event.DoesNotExist:
            return Response({"event": ["Event not found."]}, status=status.HTTP_404_NOT_FOUND)

        plan = create_or_update_plan(event)
        serializer = self.get_serializer(plan)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class EventPlanDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventPlanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return EventPlan.objects.filter(
            event__user=self.request.user
        ).select_related("event")


