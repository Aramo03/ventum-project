import logging
from datetime import timedelta

from django.conf import settings
from django.contrib import admin
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Sum
from django.shortcuts import render
from django.utils import timezone
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import serializers
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from apps.cart.models import Cart
from apps.catalog.models import Category, Product, Store
from apps.content.models import HomeBlock
from apps.leads.models import NewsletterSubscriber, WholesaleInquiry
from apps.orders.models import Order

from .models import User
from .serializers import GoogleCredentialSerializer, RegisterSerializer


class CurrentUserSerializer(serializers.ModelSerializer):
    has_password = serializers.SerializerMethodField()
    newsletter = serializers.BooleanField(required=False, write_only=True)

    class Meta:
        model = User
        fields = (
            "email",
            "first_name",
            "last_name",
            "date_joined",
            "has_password",
            "newsletter",
        )
        read_only_fields = ("email", "date_joined")

    def get_has_password(self, obj):
        return obj.has_usable_password()

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["newsletter"] = NewsletterSubscriber.objects.filter(
            email__iexact=instance.email
        ).exists()
        return data

    def update(self, instance, validated_data):
        newsletter = validated_data.pop("newsletter", serializers.empty)
        for field in ("first_name", "last_name"):
            if field in validated_data:
                setattr(instance, field, validated_data[field].strip())
        instance.save()
        if newsletter is not serializers.empty:
            existing = NewsletterSubscriber.objects.filter(
                email__iexact=instance.email
            ).first()
            if newsletter and existing is None:
                NewsletterSubscriber.objects.create(email=instance.email)
            elif not newsletter and existing is not None:
                existing.delete()
        return instance


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(
        required=False,
        allow_blank=True,
        trim_whitespace=False,
    )
    password = serializers.CharField(trim_whitespace=False)
    password_confirm = serializers.CharField(trim_whitespace=False)


@staff_member_required(login_url="/api/admin/login/")
def analytics(request):
    recent_subscriber_cutoff = timezone.now() - timedelta(days=7)

    store_analytics = {}
    for store_value, store_name in Store.choices:
        store_products = Product.objects.filter(category__store=store_value)
        store_analytics[store_value] = {
            "name": store_name,
            "published_products": store_products.filter(is_published=True).count(),
            "unpublished_products": store_products.filter(is_published=False).count(),
            "categories": Category.objects.filter(store=store_value).count(),
        }

    context = admin.site.each_context(request)
    context.update({
        "store_analytics": store_analytics,
        "newsletter_total": NewsletterSubscriber.objects.count(),
        "newsletter_recent": NewsletterSubscriber.objects.filter(
            created_at__gte=recent_subscriber_cutoff
        ).count(),
        "wholesale_total": WholesaleInquiry.objects.count(),
        "recent_wholesale": WholesaleInquiry.objects.order_by("-created_at")[:5],
        "user_total": User.objects.count(),
        "staff_total": User.objects.filter(is_staff=True).count(),
        "home_block_total": HomeBlock.objects.count(),
        "orders_total": Order.objects.count(),
        "orders_pending": Order.objects.filter(status=Order.STATUS_PENDING).count(),
        "orders_paid": Order.objects.filter(status=Order.STATUS_PAID).count(),
        "orders_cancelled": Order.objects.filter(status=Order.STATUS_CANCELLED).count(),
        "orders_revenue": Order.objects.filter(status=Order.STATUS_PAID).aggregate(
            total=Sum("amount")
        )["total"]
        or 0,
        "recent_orders": Order.objects.select_related("user").order_by("-created_at")[:6],
        "open_carts": Cart.objects.count(),
    })
    return render(request, "admin/analytics.html", context)


class CurrentUserView(APIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = CurrentUserSerializer

    def get(self, request):
        return Response(CurrentUserSerializer(request.user).data)

    def patch(self, request):
        serializer = CurrentUserSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class PasswordChangeThrottle(UserRateThrottle):
    scope = "password_change"


class PasswordChangeView(APIView):
    permission_classes = (IsAuthenticated,)
    throttle_classes = (PasswordChangeThrottle,)

    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        password = serializer.validated_data["password"]
        password_confirm = serializer.validated_data["password_confirm"]
        current_password = serializer.validated_data.get("current_password", "")
        user = request.user

        if password != password_confirm:
            return coded_error("password_mismatch", "Passwords do not match.", 400)

        if user.has_usable_password() and not user.check_password(current_password):
            return coded_error(
                "current_password_invalid",
                "The current password is incorrect.",
                400,
            )

        try:
            validate_password(password, user=user)
        except DjangoValidationError as exc:
            return coded_error("invalid_password", exc.messages, 400)

        user.set_password(password)
        user.save(update_fields=["password"])
        return Response(CurrentUserSerializer(user).data)


class RegisterThrottle(AnonRateThrottle):
    scope = "register"


class GoogleLoginThrottle(AnonRateThrottle):
    scope = "google_login"


def token_pair(user):
    refresh = RefreshToken.for_user(user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


def coded_error(code, messages, status):
    if isinstance(messages, str):
        messages = [messages]
    return Response({"code": code, "messages": list(messages)}, status=status)


def claim_name(value):
    if not isinstance(value, str):
        return ""
    return value.strip()[:150]


class RegisterView(APIView):
    permission_classes = (AllowAny,)
    throttle_classes = (RegisterThrottle,)

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = User.objects.normalize_email(serializer.validated_data["email"])
        password = serializer.validated_data["password"]
        password_confirm = serializer.validated_data["password_confirm"]
        first_name = serializer.validated_data.get("first_name", "")
        last_name = serializer.validated_data.get("last_name", "")

        if password != password_confirm:
            return coded_error("password_mismatch", "Passwords do not match.", 400)

        if User.objects.filter(email__iexact=email).exists():
            return coded_error("email_taken", "An account with this email already exists.", 400)

        candidate = User(email=email, first_name=first_name, last_name=last_name)
        try:
            validate_password(password, user=candidate)
        except DjangoValidationError as exc:
            return coded_error("invalid_password", exc.messages, 400)

        user = User.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )
        return Response(token_pair(user), status=201)


class GoogleLoginView(APIView):
    permission_classes = (AllowAny,)
    throttle_classes = (GoogleLoginThrottle,)

    def post(self, request):
        client_id = settings.GOOGLE_CLIENT_ID
        if not client_id:
            return coded_error("google_unavailable", "Google sign-in is not configured.", 503)

        serializer = GoogleCredentialSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        credential = serializer.validated_data["credential"]
        try:
            identity = id_token.verify_oauth2_token(
                credential,
                google_requests.Request(),
                client_id,
                clock_skew_in_seconds=60,
            )
        except Exception as exc:
            logging.getLogger("django.server").warning(
                "Google sign-in rejected: %s",
                exc,
            )
            return coded_error("google_invalid", "Google credential could not be verified.", 400)

        if not isinstance(identity, dict):
            return coded_error("google_invalid", "Google credential could not be verified.", 400)

        email = identity.get("email")
        if not isinstance(email, str) or not email.strip() or identity.get("email_verified") is not True:
            return coded_error(
                "google_email_unverified",
                "Google did not provide a verified email address.",
                400,
            )

        email = User.objects.normalize_email(email)
        user = User.objects.filter(email__iexact=email).first()
        if user is None:
            user = User.objects.create_user(
                email=email,
                password=None,
                first_name=claim_name(identity.get("given_name")),
                last_name=claim_name(identity.get("family_name")),
            )
            user.set_unusable_password()
            user.save(update_fields=["password"])

        return Response(token_pair(user), status=200)
