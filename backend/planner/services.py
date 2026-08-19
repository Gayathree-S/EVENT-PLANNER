from .models import EventPlan


def build_plan_summary(event):
    guest_count = getattr(event, "guest_count", 0)
    venue_type = getattr(event, "venue_type", "INDOOR")
    location = getattr(event, "location", "") or "your chosen location"
    event_type = getattr(event, "event_type", "EVENT")
    user_name = getattr(getattr(event, "user", None), "first_name", None) or getattr(getattr(event, "user", None), "username", None) or "there"
    food_required = getattr(event, "food_required", False)
    decoration_required = getattr(event, "decoration_required", False)
    photography_required = getattr(event, "photography_required", False)
    accessibility_required = getattr(event, "accessibility_required", False)

    summary = (
        f"{user_name.title()}'s {event_type.title()} plan for {guest_count} guests in {location}. "
        f"Use a {venue_type.lower()} setup with a balanced budget and a comfortable flow for arrivals, meals, and activities."
    )

    if food_required:
        summary += " Include a meal plan that fits the guest count."
    if decoration_required:
        summary += " Add a styled decor plan for the event theme."
    if photography_required:
        summary += " Reserve a photography slot for portraits and ceremony coverage."
    if accessibility_required:
        summary += " Make the layout accessible for all guests."

    schedule = [
        {"time": "09:00", "title": "Venue confirmation and setup"},
        {"time": "11:00", "title": "Guest welcome and registration"},
        {"time": "13:00", "title": "Main program or meal service"},
        {"time": "17:00", "title": "Entertainment and networking"},
    ]

    budget_breakdown = {
        "venue": max(10000, int(guest_count * 60)),
        "catering": max(15000, int(guest_count * 90)) if food_required else max(5000, int(guest_count * 25)),
        "decor": max(5000, int(guest_count * 20)) if decoration_required else max(2000, int(guest_count * 8)),
        "photography": max(4000, int(guest_count * 18)) if photography_required else max(1000, int(guest_count * 5)),
    }

    recommendations = [
        "Book the venue at least 2 weeks in advance.",
        "Keep backup seating for late arrivals.",
        "Add a simple digital RSVP confirmation flow.",
    ]

    if food_required:
        recommendations.append("Choose a catering style that matches the event schedule and guest preferences.")
    if accessibility_required:
        recommendations.append("Ensure the floor plan includes easy movement and accessible seating.")

    return {
        "summary": summary,
        "schedule": schedule,
        "budget_breakdown": budget_breakdown,
        "recommendations": recommendations,
        "plan_source": "standard",
    }


def create_or_update_plan(event):
    plan, created = EventPlan.objects.get_or_create(event=event)
    payload = build_plan_summary(event)
        
    plan.summary = payload["summary"]
    plan.schedule = payload["schedule"]
    plan.budget_breakdown = payload["budget_breakdown"]
    plan.recommendations = payload["recommendations"]
    plan.plan_source = payload["plan_source"]
    plan.save()
    return plan

