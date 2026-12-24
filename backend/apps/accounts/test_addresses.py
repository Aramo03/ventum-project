from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Address

User = get_user_model()


class AddressApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="addr@example.com", password="secret-pass-1")
        self.other = User.objects.create_user(email="other-addr@example.com", password="secret-pass-1")

    def test_addresses_require_a_token(self):
        self.assertEqual(self.client.get("/api/addresses/").status_code, 401)
        self.assertEqual(self.client.post("/api/addresses/", {}, format="json").status_code, 401)

    def test_create_list_default_and_hide_from_other_user(self):
        self.client.force_authenticate(user=self.user)
        first = self.client.post(
            "/api/addresses/",
            {"label": "Home", "city": "Yerevan", "street": "Abovyan 1", "note": ""},
            format="json",
        )
        second = self.client.post(
            "/api/addresses/",
            {"label": "Work", "city": "Gyumri", "street": "Rizhkov 2", "is_default": True},
            format="json",
        )
        self.assertEqual(first.status_code, 201)
        self.assertTrue(first.data["is_default"])
        self.assertEqual(second.status_code, 201)
        self.assertTrue(second.data["is_default"])
        self.assertFalse(Address.objects.get(pk=first.data["id"]).is_default)
        listing = self.client.get("/api/addresses/")
        self.assertEqual(len(listing.data), 2)
        self.client.force_authenticate(user=self.other)
        missing = self.client.get(f"/api/addresses/{second.data['id']}/")
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(self.client.delete(f"/api/addresses/{second.data['id']}/").status_code, 404)

    def test_delete_promotes_another_default(self):
        self.client.force_authenticate(user=self.user)
        first = self.client.post(
            "/api/addresses/",
            {"label": "Home", "city": "Yerevan", "street": "Abovyan 1"},
            format="json",
        )
        second = self.client.post(
            "/api/addresses/",
            {"label": "Work", "city": "Gyumri", "street": "Rizhkov 2"},
            format="json",
        )
        self.client.delete(f"/api/addresses/{first.data['id']}/")
        self.assertTrue(Address.objects.get(pk=second.data["id"]).is_default)


class ChangePasswordTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="pass@example.com", password="Old-pass-1")
        self.client.force_authenticate(user=self.user)

    def test_wrong_current_password(self):
        response = self.client.post(
            "/api/auth/change-password/",
            {"current_password": "nope", "new_password": "New-pass-2", "new_password_confirm": "New-pass-2"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "wrong_password")
        self.assertTrue(self.user.check_password("Old-pass-1"))

    def test_short_password_uses_validator(self):
        response = self.client.post(
            "/api/auth/change-password/",
            {"current_password": "Old-pass-1", "new_password": "short", "new_password_confirm": "short"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["code"], "invalid_password")

    def test_success_keeps_the_same_user(self):
        response = self.client.post(
            "/api/auth/change-password/",
            {
                "current_password": "Old-pass-1",
                "new_password": "New-pass-2",
                "new_password_confirm": "New-pass-2",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("New-pass-2"))
        me = self.client.get("/api/auth/me/")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data["email"], "pass@example.com")
