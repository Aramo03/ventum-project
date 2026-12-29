from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

User = get_user_model()


class FavoriteRouteTests(TestCase):
    """Saved products are intentionally local to the browser (not an account API)."""

    def test_retired_favorite_routes_are_not_exposed(self):
        client = APIClient()
        user = User.objects.create_user(email="fav@example.com", password="secret-pass")
        for actor in (None, user):
            client.force_authenticate(user=actor)
            self.assertEqual(client.get("/api/favorites/").status_code, 404)
            self.assertEqual(client.post("/api/favorites/", {"sku": "FAV-001"}, format="json").status_code, 404)
            self.assertEqual(client.delete("/api/favorites/FAV-001/").status_code, 404)


class ProfileApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="profile@example.com", password="secret-pass")
        self.other = User.objects.create_user(email="other@example.com", password="secret-pass")
        self.url = reverse("current_user")

    def test_profile_requires_authentication(self):
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.client.patch(self.url, {"first_name": "Ani"}, format="json").status_code, 401)

    def test_patch_me_updates_name_and_keeps_email(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.url,
            {"first_name": "Ani", "last_name": "Petrosyan", "email": self.other.email},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["first_name"], "Ani")
        self.assertEqual(response.data["last_name"], "Petrosyan")
        self.assertEqual(response.data["email"], "profile@example.com")
        self.user.refresh_from_db()
        self.other.refresh_from_db()
        self.assertEqual(self.user.first_name, "Ani")
        self.assertEqual(self.user.email, "profile@example.com")
        self.assertEqual(self.other.first_name, "")
        self.assertNotIn("password", response.data)
