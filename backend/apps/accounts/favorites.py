from decimal import Decimal

from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product
from apps.catalog.serializers import absolute_media_url, translated_value
from apps.core.translations import parse_language

from .models import Favorite

_LANGUAGE_PARAMETER = OpenApiParameter(
    name="language",
    type=str,
    location=OpenApiParameter.QUERY,
    required=False,
    description="Content language. Blank means English.",
)


def money(value):
    return format(Decimal(value).quantize(Decimal("0.01")), ".2f")


def favorite_item(favorite, language, request):
    product = favorite.product
    image = next(iter(product.images.all()), None)
    return {
        "sku": product.sku,
        "name": translated_value(product.translations.all(), language, "name"),
        "price": money(product.price),
        "store": product.category.store,
        "image": absolute_media_url(request, image.image) if image is not None else None,
    }


class FavoriteLanguageMixin:
    permission_classes = (IsAuthenticated,)

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        try:
            request.favorite_language = parse_language(request.query_params.get("language"))
        except ValueError as exc:
            raise ValidationError({"language": exc.args[0]}) from exc


def published_product(sku):
    return get_object_or_404(
        Product.objects.select_related("category"),
        sku=sku,
        is_published=True,
    )


def favorite_queryset(user):
    return (
        Favorite.objects.filter(user=user)
        .select_related("product__category")
        .prefetch_related("product__translations", "product__images")
        .order_by("-created_at", "-pk")
    )


class FavoriteListCreateView(FavoriteLanguageMixin, APIView):
    @extend_schema(tags=["favorites"], parameters=[_LANGUAGE_PARAMETER])
    def get(self, request):
        rows = [
            favorite_item(row, request.favorite_language, request)
            for row in favorite_queryset(request.user)
        ]
        return Response(rows)

    @extend_schema(tags=["favorites"], parameters=[_LANGUAGE_PARAMETER])
    def post(self, request):
        sku = request.data.get("sku")
        if not isinstance(sku, str) or not sku.strip():
            return Response({"detail": "sku is required."}, status=400)
        product = published_product(sku.strip())
        favorite, created = Favorite.objects.get_or_create(
            user=request.user,
            product=product,
        )
        favorite = favorite_queryset(request.user).get(pk=favorite.pk)
        return Response(
            favorite_item(favorite, request.favorite_language, request),
            status=201 if created else 200,
        )


class FavoriteDetailView(FavoriteLanguageMixin, APIView):
    @extend_schema(tags=["favorites"])
    def delete(self, request, sku):
        deleted, _details = Favorite.objects.filter(
            user=request.user,
            product__sku=sku,
        ).delete()
        if not deleted:
            return Response({"detail": "Not found."}, status=404)
        return Response(status=204)
