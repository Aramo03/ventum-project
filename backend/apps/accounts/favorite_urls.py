from django.urls import path

from .favorites import FavoriteDetailView, FavoriteListCreateView

urlpatterns = [
    path("", FavoriteListCreateView.as_view(), name="favorite-list"),
    path("<str:sku>/", FavoriteDetailView.as_view(), name="favorite-detail"),
]
