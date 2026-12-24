from django.urls import path

from .addresses import AddressDetailView, AddressListCreateView

urlpatterns = [
    path("", AddressListCreateView.as_view(), name="address-list"),
    path("<int:pk>/", AddressDetailView.as_view(), name="address-detail"),
]
