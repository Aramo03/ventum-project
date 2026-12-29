from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient, APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from apps.cart.models import Cart, CartItem
from apps.catalog.models import Category, Product

from .models import Order, OrderLine

User = get_user_model()


class OrderListAndDetailApiTests(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="daniel@example.com",
            password="StrongPassword123!",
        )
        self.other_user = User.objects.create_user(
            email="other@example.com",
            password="StrongPassword123!",
        )

    def _authenticate(self, user):
        token = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_orders_list_requires_jwt_returns_401(self):
        url = reverse("orders:order-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_orders_list_empty_returns_200_empty_page(self):
        self._authenticate(self.user)
        url = reverse("orders:order-list")
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, {"count": 0, "next": None, "previous": None, "results": []})

    def test_orders_list_returns_user_orders_newest_first_with_items_and_dates(self):
        older_order = Order.objects.create(
            user=self.user,
            bill_no="BILL-001",
            status="pending",
            amount=Decimal("2500.00"),
        )
        OrderLine.objects.create(
            order=older_order,
            sku="TXT-001",
            name="Linen Towel",
            qty=1,
            price=Decimal("2500.00"),
            line_total=Decimal("2500.00"),
        )

        newer_order = Order.objects.create(
            user=self.user,
            bill_no="BILL-002",
            status="paid",
            amount=Decimal("5000.00"),
        )
        OrderLine.objects.create(
            order=newer_order,
            sku="BBY-002",
            name="Cotton Blanket",
            qty=2,
            price=Decimal("2500.00"),
            line_total=Decimal("5000.00"),
        )

        # Այլ օգտատիրոջ պատվեր, որը չպետք է երևա այս ցուցակում
        foreign_order = Order.objects.create(
            user=self.other_user,
            bill_no="BILL-OTHER",
            status="pending",
            amount=Decimal("9000.00"),
        )
        OrderLine.objects.create(
            order=foreign_order,
            sku="TXT-999",
            name="Other Item",
            qty=1,
            price=Decimal("9000.00"),
            line_total=Decimal("9000.00"),
        )

        self._authenticate(self.user)
        url = reverse("orders:order-list")
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 2)
        self.assertIsNone(response.data["next"])
        self.assertIsNone(response.data["previous"])
        rows = response.data["results"]
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0]["bill_no"], "BILL-002")
        self.assertEqual(rows[1]["bill_no"], "BILL-001")

        first_item = rows[0]["items"][0]
        for field in ("sku", "name", "qty", "line_total"):
            self.assertIn(field, first_item)
        for field in ("bill_no", "status", "amount", "created_at", "paid_at", "items"):
            self.assertIn(field, rows[0])

    def test_orders_pagination_counts_only_own_orders_and_preserves_order(self):
        for i in range(13):
            Order.objects.create(user=self.user, bill_no=f"PAGE-{i:02}", amount=Decimal("100.00"))
        Order.objects.create(user=self.other_user, bill_no="PAGE-FOREIGN", amount=Decimal("100.00"))
        self._authenticate(self.user)
        url = reverse("orders:order-list")
        first = self.client.get(url)
        self.assertEqual(first.status_code, 200)
        self.assertEqual(first.data["count"], 13)
        self.assertEqual(len(first.data["results"]), 12)
        self.assertEqual(first.data["results"][0]["bill_no"], "PAGE-12")
        self.assertIsNotNone(first.data["next"])
        second = self.client.get(url, {"page": 2})
        self.assertEqual(second.status_code, 200)
        self.assertEqual(second.data["count"], 13)
        self.assertEqual([row["bill_no"] for row in second.data["results"]], ["PAGE-00"])
        self.assertIsNone(second.data["next"])
        self.assertIsNotNone(second.data["previous"])

    def test_foreign_order_detail_returns_404_and_own_returns_200(self):
        foreign_order = Order.objects.create(
            user=self.other_user,
            bill_no="BILL-FOREIGN-404",
            status="pending",
            amount=Decimal("4000.00"),
        )
        own_order = Order.objects.create(
            user=self.user,
            bill_no="BILL-OWN-200",
            status="pending",
            amount=Decimal("3200.00"),
        )

        self._authenticate(self.user)

        foreign_url = reverse("orders:order-detail",
                              kwargs={"bill_no": foreign_order.bill_no})
        foreign_resp = self.client.get(foreign_url)
        self.assertEqual(foreign_resp.status_code, status.HTTP_404_NOT_FOUND)

        own_url = reverse("orders:order-detail",
                          kwargs={"bill_no": own_order.bill_no})
        own_resp = self.client.get(own_url)
        self.assertEqual(own_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(own_resp.data["bill_no"], "BILL-OWN-200")

    def test_only_pending_order_can_be_cancelled(self):
        pending = Order.objects.create(
            user=self.user,
            bill_no="BILL-CANCEL",
            status="pending",
            amount=Decimal("1800.00"),
        )
        paid = Order.objects.create(
            user=self.user,
            bill_no="BILL-PAID",
            status="paid",
            amount=Decimal("2200.00"),
        )
        foreign = Order.objects.create(
            user=self.other_user,
            bill_no="BILL-FOREIGN-CANCEL",
            status="pending",
            amount=Decimal("900.00"),
        )

        pending_url = reverse("orders:order-cancel", kwargs={"bill_no": pending.bill_no})
        anonymous = self.client.post(pending_url)
        self.assertEqual(anonymous.status_code, status.HTTP_401_UNAUTHORIZED)

        self._authenticate(self.user)
        cancelled = self.client.post(pending_url)
        self.assertEqual(cancelled.status_code, status.HTTP_200_OK)
        self.assertEqual(cancelled.data["status"], "cancelled")
        pending.refresh_from_db()
        self.assertEqual(pending.status, Order.STATUS_CANCELLED)

        again = self.client.post(pending_url)
        self.assertEqual(again.status_code, status.HTTP_400_BAD_REQUEST)

        paid_resp = self.client.post(
            reverse("orders:order-cancel", kwargs={"bill_no": paid.bill_no}),
        )
        self.assertEqual(paid_resp.status_code, status.HTTP_400_BAD_REQUEST)
        paid.refresh_from_db()
        self.assertEqual(paid.status, "paid")

        foreign_resp = self.client.post(
            reverse("orders:order-cancel", kwargs={"bill_no": foreign.bill_no}),
        )
        self.assertEqual(foreign_resp.status_code, status.HTTP_404_NOT_FOUND)
        foreign.refresh_from_db()
        self.assertEqual(foreign.status, "pending")


class OrderCashCheckoutApiTests(APITestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="cash-checkout@example.com",
            password="StrongPassword123!",
        )
        category = Category.objects.create(slug="cash-checkout", store="textile")
        self.checked_out = Product.objects.create(
            category=category,
            price=Decimal("32900.00"),
            sku="TEXTILE-HOME-001",
            is_published=True,
        )
        self.kept = Product.objects.create(
            category=category,
            price=Decimal("5000.00"),
            sku="TEXTILE-KEEP-001",
            is_published=True,
        )
        cart = Cart.objects.create(user=self.user)
        CartItem.objects.create(cart=cart, product=self.checked_out, qty=2)
        CartItem.objects.create(cart=cart, product=self.kept, qty=1)
        self.cash_order = Order.objects.create(
            user=self.user,
            bill_no="VNT-CASH",
            status="pending",
            payment="cash",
            amount=Decimal("32900.00"),
            email=self.user.email,
            name="Cash Buyer",
        )
        OrderLine.objects.create(
            order=self.cash_order,
            sku="TEXTILE-HOME-001",
            name="Bed linen",
            qty=1,
            price=Decimal("32900.00"),
            line_total=Decimal("32900.00"),
        )
        self.card_order = Order.objects.create(
            user=self.user,
            bill_no="VNT-CARD",
            status="paid",
            payment="card",
            amount=Decimal("5000.00"),
            email=self.user.email,
            name="Cash Buyer",
        )
        OrderLine.objects.create(
            order=self.card_order,
            sku="TEXTILE-KEEP-001",
            name="Kept item",
            qty=1,
            price=Decimal("5000.00"),
            line_total=Decimal("5000.00"),
        )
        token = RefreshToken.for_user(self.user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_cash_checkout_deletes_matching_cart_lines_and_keeps_the_rest(self):
        url = reverse("orders:order-cash-checkout", kwargs={"bill_no": "VNT-CASH"})

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["removed"], ["TEXTILE-HOME-001"])
        self.assertEqual(response.data["cart"]["count"], 1)
        self.assertEqual(
            [item["sku"] for item in response.data["cart"]["items"]],
            ["TEXTILE-KEEP-001"],
        )
        self.assertFalse(
            CartItem.objects.filter(cart__user=self.user, product=self.checked_out).exists()
        )
        self.assertTrue(
            CartItem.objects.filter(cart__user=self.user, product=self.kept).exists()
        )

        again = self.client.get("/api/cart/")
        self.assertEqual(again.status_code, status.HTTP_200_OK)
        self.assertEqual(
            [item["sku"] for item in again.data["items"]],
            ["TEXTILE-KEEP-001"],
        )

        self.cash_order.refresh_from_db()
        self.assertIsNotNone(self.cash_order.cash_checked_at)
        listed = self.client.get(reverse("orders:order-list"))
        self.assertEqual(listed.status_code, status.HTTP_200_OK)
        rows = listed.data["results"] if isinstance(listed.data, dict) else listed.data
        bills = [row["bill_no"] for row in rows]
        self.assertNotIn("VNT-CASH", bills)
        self.assertIn("VNT-CARD", bills)

        hidden = self.client.get(reverse("orders:order-detail", kwargs={"bill_no": "VNT-CASH"}))
        self.assertEqual(hidden.status_code, status.HTTP_404_NOT_FOUND)

    def test_card_checkout_does_not_change_the_cart(self):
        url = reverse("orders:order-cash-checkout", kwargs={"bill_no": "VNT-CARD"})

        response = self.client.post(url)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(CartItem.objects.filter(cart__user=self.user).count(), 2)
        self.card_order.refresh_from_db()
        self.assertIsNone(self.card_order.cash_checked_at)
