from unittest.mock import patch

from django.test import TestCase, override_settings

from .services import fetch_overpass_venues


class VenueServiceTests(TestCase):
    @override_settings(OVERPASS_URL="https://example.test")
    def test_fetch_overpass_venues_supports_way_elements(self):
        payload = {
            "elements": [
                {
                    "type": "way",
                    "center": {"lat": 12.9716, "lon": 77.5946},
                    "tags": {"name": "City Hall", "amenity": "community_centre"},
                }
            ]
        }

        with patch("maps.services.requests.post") as mock_post:
            mock_post.return_value.raise_for_status.return_value = None
            mock_post.return_value.json.return_value = payload

            venues = fetch_overpass_venues("Coimbatore", "wedding")

        self.assertEqual(len(venues), 1)
        self.assertEqual(venues[0]["name"], "City Hall")
        self.assertEqual(venues[0]["category"], "community_centre")
        self.assertEqual(venues[0]["source"], "overpass")
