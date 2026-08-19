import math
from decimal import Decimal

import requests
from django.conf import settings

from .models import Venue

def geocode_location(location):
    if not location:
        return None
    try:
        headers = {"User-Agent": "EventPlannerAgent/1.0"}
        query = location.strip()
        url = f"https://nominatim.openstreetmap.org/search?q={requests.utils.quote(query)}&format=json&limit=1"
        res = requests.get(url, headers=headers, timeout=10)
        res.raise_for_status()
        data = res.json()
        if data:
            return float(data[0]["lat"]), float(data[0]["lon"])
    except Exception as e:
        print(f"Geocoding failed for '{location}': {e}")
    return None


def calculate_haversine_distance(lat1, lon1, lat2, lon2):
    R = 6371.0  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)


def fetch_overpass_venues(location, event_type):
    if not getattr(settings, "OVERPASS_URL", None):
        return []

    coords = geocode_location(location)
    lat, lon = None, None
    if coords:
        lat, lon = coords
        query = f"""
        [out:json][timeout:25];
        (
          node(around:5000, {lat}, {lon})["amenity"~"conference_centre|community_centre|events_venue|hall|restaurant|cafe|banquet_hall|pub|bar"];
          way(around:5000, {lat}, {lon})["amenity"~"conference_centre|community_centre|events_venue|hall|restaurant|cafe|banquet_hall|pub|bar"];
          relation(around:5000, {lat}, {lon})["amenity"~"conference_centre|community_centre|events_venue|hall|restaurant|cafe|banquet_hall|pub|bar"];
        );
        out center;
        """
    else:
        city = location.split(",")[0].strip() or "Chennai"
        query = f"""
        [out:json][timeout:25];
        area[name~"{city}",i];
        (
          node["amenity"~"conference_centre|community_centre|events_venue|hall|restaurant|cafe"](area);
          way["amenity"~"conference_centre|community_centre|events_venue|hall|restaurant|cafe"](area);
          relation["amenity"~"conference_centre|community_centre|events_venue|hall|restaurant|cafe"](area);
        );
        out center;
        """
    endpoints = [settings.OVERPASS_URL, "https://overpass.kumi.systems/api/interpreter"]
    for endpoint in dict.fromkeys(endpoints):
        try:
            response = requests.post(
                endpoint,
                data={"data": query},
                headers={"User-Agent": "EventPlanner/1.0 (venue search)", "Accept": "application/json"},
                timeout=25,
            )
            response.raise_for_status()
            payload = response.json()
        except (requests.RequestException, ValueError) as error:
            print(f"Venue provider unavailable at {endpoint}: {error}")
            continue

        elements = payload.get("elements", [])
        venues = []
        for element in elements[:12]:
            if element.get("type") == "node":
                v_lat = element.get("lat")
                v_lon = element.get("lon")
            elif element.get("type") in {"way", "relation"}:
                center = element.get("center") or {}
                v_lat = center.get("lat")
                v_lon = center.get("lon")
            else:
                continue
            tags = element.get("tags") or {}
            name = tags.get("name") or f"Venue {len(venues) + 1}"
            
            dist = calculate_haversine_distance(lat, lon, v_lat, v_lon) if (lat is not None and lon is not None) else 1.5
            
            venues.append(
                {
                    "name": name,
                    "category": tags.get("amenity") or (event_type or "venue"),
                    "latitude": v_lat,
                    "longitude": v_lon,
                    "address": tags.get("addr:street") or tags.get("addr:full") or location,
                    "phone": tags.get("phone") or "",
                    "website": tags.get("website") or "",
                    "distance_km": dist,
                    "source": "overpass",
                }
            )
        return venues
    return []


def fetch_location_search_venues(location, event_type):
    """Return real named places when the detailed venue provider is unavailable."""
    if not location:
        return []

    try:
        query = f"{event_type or 'event'} venue in {location}"
        response = requests.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": query, "format": "jsonv2", "limit": 10, "addressdetails": 1},
            headers={"User-Agent": "EventPlanner/1.0 (venue search)"},
            timeout=15,
        )
        response.raise_for_status()
        results = response.json()
        venues = []
        for result in results:
            name = result.get("name") or result.get("display_name", "").split(",")[0].strip()
            if not name:
                continue
            venues.append(
                {
                    "name": name,
                    "category": result.get("type") or "venue",
                    "latitude": result.get("lat"),
                    "longitude": result.get("lon"),
                    "address": result.get("display_name") or location,
                    "distance_km": None,
                    "source": "location_search",
                }
            )
        return venues
    except (requests.RequestException, ValueError) as error:
        print(f"Location venue search unavailable: {error}")
        return []


def sync_venues_for_event(event, location=None):
    search_location = (location or event.location or "").strip()
    combined = fetch_overpass_venues(search_location, event.event_type)
    if not combined:
        combined = fetch_location_search_venues(search_location, event.event_type)

    # Remove placeholder records created by earlier versions before storing
    # provider results. Existing manually imported venues are retained.
    Venue.objects.filter(event=event, source="seed").delete()

    for item in combined:
        Venue.objects.update_or_create(
            event=event,
            name=item["name"],
            defaults={
                "category": item["category"],
                "latitude": Decimal(str(item.get("latitude") or 0)),
                "longitude": Decimal(str(item.get("longitude") or 0)),
                "address": item.get("address") or "",
                "phone": item.get("phone") or "",
                "website": item.get("website") or "",
                "distance_km": item.get("distance_km"),
                "source": item.get("source") or "overpass",
                "description": "",
            },
        )

    return Venue.objects.filter(event=event).order_by("-created_at")
