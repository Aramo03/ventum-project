import logging

from django.conf import settings
from django.contrib import admin
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import render
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import serializers
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from apps.leads.models import NewsletterSubscriber

from .cms import studio_context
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
    try:
        days = int(request.GET.get("days", "14"))
    except (TypeError, ValueError):
        days = 14
    if days not in (7, 14, 30):
        days = 14

    context = admin.site.each_context(request)
    context.update(studio_context(days))
    context["windows"] = [
        {
            "label": "7 օր",
            "href": "/api/admin/analytics/?days=7",
            "variant": "primary" if days == 7 else "default",
        },
        {
            "label": "14 օր",
            "href": "/api/admin/analytics/?days=14",
            "variant": "primary" if days == 14 else "default",
        },
        {
            "label": "30 օր",
            "href": "/api/admin/analytics/?days=30",
            "variant": "primary" if days == 30 else "default",
        },
    ]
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
