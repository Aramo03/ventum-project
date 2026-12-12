from rest_framework import serializers

from .models import Order, OrderLine


class OrderLineSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderLine
        fields = ["sku", "name", "qty", "price", "line_total"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderLineSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["bill_no", "status", "payment", "amount", "email", "name", "created_at", "paid_at", "items"]


class OrderListSerializer(OrderSerializer):
    pass


class OrderDetailSerializer(OrderSerializer):
    pass