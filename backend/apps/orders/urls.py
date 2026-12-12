from django.urls import path

from .views import OrderCashCheckoutView, OrderDetailView, OrderListView

app_name = "orders"

urlpatterns = [
    path("", OrderListView.as_view(), name="order-list"),
    path("<str:bill_no>/cash-checkout/", OrderCashCheckoutView.as_view(), name="order-cash-checkout"),
    path("<str:bill_no>/", OrderDetailView.as_view(), name="order-detail"),
]