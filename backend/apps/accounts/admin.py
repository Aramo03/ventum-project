from django.contrib import admin
from django.contrib.auth.admin import GroupAdmin as BaseGroupAdmin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group
from django.db.models import Count
from unfold.admin import ModelAdmin
from unfold.decorators import display
from unfold.forms import AdminPasswordChangeForm, UserChangeForm, UserCreationForm

from .models import User


class AccountCreationForm(UserCreationForm):
    class Meta(UserCreationForm.Meta):
        model = User
        fields = ("email",)


class AccountChangeForm(UserChangeForm):
    class Meta(UserChangeForm.Meta):
        model = User
        fields = ("email", "first_name", "last_name")


admin.site.unregister(Group)


@admin.register(Group)
class GroupAdmin(BaseGroupAdmin, ModelAdmin):
    pass


@admin.register(User)
class AccountUserAdmin(BaseUserAdmin, ModelAdmin):
    form = AccountChangeForm
    add_form = AccountCreationForm
    change_password_form = AdminPasswordChangeForm
    ordering = ("-date_joined",)
    list_display = (
        "email",
        "first_name",
        "last_name",
        "is_active",
        "role_label",
        "order_count",
        "date_joined",
    )
    list_display_links = ("email",)
    list_filter = ("is_staff", "is_superuser", "is_active", "date_joined")
    list_filter_submit = True
    search_fields = ("email", "first_name", "last_name")
    date_hierarchy = "date_joined"
    empty_value_display = "—"
    readonly_fields = ("last_login", "date_joined")
    filter_horizontal = ("groups", "user_permissions")
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Անձնական", {"fields": ("first_name", "last_name")}),
        (
            "Մուտք",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        ("Գործողություն", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "password1", "password2", "usable_password"),
            },
        ),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(order_count=Count("orders"))

    @display(description="Պատվերներ", ordering="order_count")
    def order_count(self, obj):
        return obj.order_count

    @display(
        description="Դեր",
        label={"admin": "danger", "staff": "info", "customer": "success"},
    )
    def role_label(self, obj):
        if obj.is_superuser:
            return "admin", "Ադմին"
        if obj.is_staff:
            return "staff", "Աշխատակից"
        return "customer", "Հաճախորդ"
