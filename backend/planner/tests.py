from django.contrib.auth import get_user_model
from django.test import TestCase

from events.models import Event
from planner.services import create_or_update_plan


class PlannerServiceTests(TestCase):
    def test_create_or_update_plan_includes_user_details(self):
        User = get_user_model()
        user = User.objects.create_user(
            username="alice",
            email="alice@example.com",
            password="secret123",
            first_name="Alice",
        )

        event = Event.objects.create(
            user=user,
            name="Birthday Celebration",
            event_type=Event.EventType.BIRTHDAY,
            event_date="2026-10-01",
            start_time="18:00:00",
            end_time="22:00:00",
            guest_count=80,
            budget=50000,
            venue_type=Event.VenueType.INDOOR,
            location="Chennai",
            food_required=True,
            catering_type="Vegetarian",
            decoration_required=True,
            decoration_style="Elegant",
            photography_required=True,
            music_required=True,
            parking_required=True,
            accommodation_required=False,
            accessibility_required=True,
            theme="Garden",
            special_requirements="Need a kids corner",
        )

        plan = create_or_update_plan(event)

        self.assertTrue(plan.summary)
        self.assertIn("Alice", plan.summary)
