from django.urls import path

from .views import OrderCancelView, OrderDetailView, OrderListView

app_name = "orders"

urlpatterns = [
    path("", OrderListView.as_view(), name="order-list"),
    path("<str:bill_no>/cancel/", OrderCancelView.as_view(), name="order-cancel"),
    path("<str:bill_no>/", OrderDetailView.as_view(), name="order-detail"),
]