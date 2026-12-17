from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.urls import reverse

User = get_user_model()


class UserModelTests(TestCase):
    def test_username_field_is_email(self):
        self.assertEqual(User.USERNAME_FIELD, "email")

    def test_create_user_with_email_login(self):
        user = User.objects.create_user(
            email="ashot@example.com",
            password="secret-pass",
        )
        self.assertEqual(user.email, "ashot@example.com")
        self.assertTrue(user.check_password("secret-pass"))
        self.assertIsNone(user.username)

    def test_email_must_be_unique(self):
        User.objects.create_user(email="dup@example.com", password="secret-pass")
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                User.objects.create_user(email="dup@example.com", password="other-pass")


class StudioAdminTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_superuser(
            email="studio@example.com",
            password="studio-pass-123",
        )
        self.client.force_login(self.user)

    def test_dashboard_and_analytics_render(self):
        home = self.client.get(reverse("admin:index"))
        self.assertEqual(home.status_code, 200)
        self.assertContains(home, "Ստուդիա")
        self.assertContains(home, "Վճարված եկամուտ")

        report = self.client.get("/api/admin/analytics/?days=30")
        self.assertEqual(report.status_code, 200)
        self.assertContains(report, "Վերլուծություն")
        self.assertContains(report, "Ամենավաճառվող տողերը")

        products = self.client.get(reverse("admin:catalog_product_changelist"))
        self.assertEqual(products.status_code, 200)
        self.assertContains(products, "Կատեգորիաներ")

    def test_analytics_requires_staff(self):
        self.client.logout()
        response = self.client.get("/api/admin/analytics/")
        self.assertEqual(response.status_code, 302)
