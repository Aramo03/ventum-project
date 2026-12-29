from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

User = get_user_model()


class AddressRouteTests(TestCase):
    """The current checkout has no server-side saved-address book."""

    def test_retired_address_routes_are_not_exposed(self):
        client = APIClient()
        user = User.objects.create_user(email="addr@example.com", password="secret-pass-1")
        for actor in (None, user):
            client.force_authenticate(user=actor)
            self.assertEqual(client.get("/api/addresses/").status_code, 404)
            self.assertEqual(client.post("/api/addresses/", {}, format="json").status_code, 404)
            self.assertEqual(client.delete("/api/addresses/1/").status_code, 404)


class ChangePasswordTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.user = User.objects.create_user(email="pass@example.com", password="Old-pass-1")
        self.client.force_authenticate(user=self.user)
        self.url = reverse("password_change")

    def payload(self, current="Old-pass-1", password="New-pass-2", confirm="New-pass-2"):
        return {"current_password": current, "password": password, "password_confirm": confirm}

    def test_password_change_requires_authentication(self):
        self.client.force_authenticate(user=None)
        response = self.client.post(self.url, self.payload(), format="json")
        self.assertEqual(response.status_code, 401)

    def test_wrong_current_password(self):
        response = self.client.post(self.url, self.payload(current="nope"), format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "current_password_invalid")
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("Old-pass-1"))

    def test_short_password_uses_validator(self):
        response = self.client.post(self.url, self.payload(password="short", confirm="short"), format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "invalid_password")
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("Old-pass-1"))

    def test_password_mismatch_does_not_change_password(self):
        response = self.client.post(self.url, self.payload(confirm="different-password"), format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "password_mismatch")
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("Old-pass-1"))

    def test_success_keeps_the_same_user(self):
        response = self.client.post(self.url, self.payload(), format="json")
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("New-pass-2"))
        self.assertFalse(self.user.check_password("Old-pass-1"))
        me = self.client.get(reverse("current_user"))
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["email"], "pass@example.com")
        self.assertNotIn("password", me.data)
