from django.db import transaction
from django.db.models.functions import Lower
from django.shortcuts import get_object_or_404
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.cart.models import Cart, CartItem
from apps.cart.serializers import cart_representation
from apps.core.translations import parse_language

from .models import Order
from .serializers import OrderDetailSerializer, OrderListSerializer


class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderListSerializer

    @extend_schema(responses={200: OrderListSerializer(many=True)})
    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user, cash_checked_at__isnull=True)
            .prefetch_related("items")
            .order_by("-created_at", "-pk")
        )


class OrderDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses={200: OrderDetailSerializer})
    def get(self, request, bill_no: str):
        order = get_object_or_404(
            Order.objects.prefetch_related("items"),
            bill_no=bill_no,
            user=request.user,
            cash_checked_at__isnull=True,
        )
        serializer = OrderDetailSerializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)


class OrderCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=None, responses={200: OrderDetailSerializer})
    def post(self, request, bill_no: str):
        order = get_object_or_404(
            Order.objects.prefetch_related("items"),
            bill_no=bill_no,
            user=request.user,
        )
        if order.status != Order.STATUS_PENDING:
            return Response(
                {"code": "not_pending", "detail": "Only a pending order can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        order.status = Order.STATUS_CANCELLED
        order.save(update_fields=("status",))
        return Response(OrderDetailSerializer(order).data, status=status.HTTP_200_OK)


class OrderCashCheckoutView(APIView):
    """Remove a cash order's products from the signed-in user's cart."""

    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses={200: dict})
    def post(self, request, bill_no: str):
        order = get_object_or_404(
            Order.objects.prefetch_related("items"),
            bill_no=bill_no,
            user=request.user,
        )
        if order.payment != Order.PAYMENT_CASH:
            return Response(
                {"detail": "Only cash orders can be checked out."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        wanted = {
            sku.strip().lower()
            for sku in order.items.values_list("sku", flat=True)
            if sku and sku.strip()
        }
        removed = []
        with transaction.atomic():
            if wanted:
                matches = list(
                    CartItem.objects.select_related("product")
                    .annotate(sku_key=Lower("product__sku"))
                    .filter(cart__user=request.user, sku_key__in=wanted)
                )
                removed = [item.product.sku for item in matches]
                if matches:
                    CartItem.objects.filter(pk__in=[item.pk for item in matches]).delete()

            if order.cash_checked_at is None:
                order.cash_checked_at = timezone.now()
                order.save(update_fields=["cash_checked_at"])

        try:
            language = parse_language(request.query_params.get("language"))
        except ValueError:
            language = "en"

        cart = Cart.objects.filter(user=request.user).first()
        if cart is None:
            cart_payload = {"count": 0, "total": "0.00", "items": []}
        else:
            cart_payload = cart_representation(cart, language)

        return Response(
            {
                "bill_no": order.bill_no,
                "payment": order.payment,
                "removed": removed,
                "cart": cart_payload,
            },
            status=status.HTTP_200_OK,
        )
