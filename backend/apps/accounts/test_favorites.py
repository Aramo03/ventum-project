from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import Favorite
from apps.catalog.models import Category, Product, ProductTranslation

User = get_user_model()


class FavoriteApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="fav@example.com", password="secret-pass")
        self.other = User.objects.create_user(email="other@example.com", password="secret-pass")
        category = Category.objects.create(slug="fav-textile", store="textile")
        self.published = Product.objects.create(
            category=category,
            price=Decimal("1250.00"),
            sku="FAV-001",
            is_published=True,
        )
        ProductTranslation.objects.create(
            product=self.published,
            language="en",
            name="Towel",
            description="Soft",
        )
        self.unpublished = Product.objects.create(
            category=category,
            price=Decimal("10.00"),
            sku="FAV-DRAFT",
            is_published=False,
        )

    def test_favorites_without_token_return_401(self):
        self.assertEqual(self.client.get("/api/favorites/").status_code, 401)
        self.assertEqual(
            self.client.post("/api/favorites/", {"sku": self.published.sku}, format="json").status_code,
            401,
        )
        self.assertEqual(self.client.delete(f"/api/favorites/{self.published.sku}/").status_code, 401)

    def test_empty_list_is_plain_array(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get("/api/favorites/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, [])

    def test_repeat_post_keeps_one_row(self):
        self.client.force_authenticate(user=self.user)
        first = self.client.post("/api/favorites/", {"sku": self.published.sku}, format="json")
        second = self.client.post("/api/favorites/", {"sku": self.published.sku}, format="json")
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(Favorite.objects.filter(user=self.user).count(), 1)
        self.assertEqual(second.data["sku"], "FAV-001")
        self.assertEqual(second.data["name"], "Towel")
        self.assertEqual(second.data["price"], "1250.00")
        self.assertEqual(second.data["store"], "textile")
        listing = self.client.get("/api/favorites/")
        self.assertEqual(len(listing.data), 1)

    def test_unpublished_sku_is_404(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post("/api/favorites/", {"sku": self.unpublished.sku}, format="json")
        self.assertEqual(response.status_code, 404)

    def test_other_user_does_not_see_sku(self):
        self.client.force_authenticate(user=self.user)
        self.client.post("/api/favorites/", {"sku": self.published.sku}, format="json")
        self.client.force_authenticate(user=self.other)
        listing = self.client.get("/api/favorites/")
        self.assertEqual(listing.data, [])
        missing = self.client.delete(f"/api/favorites/{self.published.sku}/")
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(Favorite.objects.filter(user=self.user).count(), 1)

    def test_delete_removes_own_row(self):
        self.client.force_authenticate(user=self.user)
        self.client.post("/api/favorites/", {"sku": self.published.sku}, format="json")
        response = self.client.delete(f"/api/favorites/{self.published.sku}/")
        self.assertEqual(response.status_code, 204)
        self.assertEqual(self.client.get("/api/favorites/").data, [])

    def test_patch_me_updates_name_and_keeps_email(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            "/api/auth/me/",
            {"first_name": "Ani", "last_name": "Petrosyan", "email": "other@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["first_name"], "Ani")
        self.assertEqual(response.data["last_name"], "Petrosyan")
        self.assertEqual(response.data["email"], "fav@example.com")
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "fav@example.com")
