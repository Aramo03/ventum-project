from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order
from .serializers import OrderDetailSerializer, OrderListSerializer


class OrderListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = OrderListSerializer

    @extend_schema(responses={200: OrderListSerializer(many=True)})
    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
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