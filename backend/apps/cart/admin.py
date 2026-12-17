from django.contrib import admin
from django.db.models import Count, Sum
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import display

from .models import Cart, CartItem


class CartItemInline(TabularInline):
    model = CartItem
    extra = 0
    fields = ("product", "qty")
    autocomplete_fields = ("product",)


@admin.register(Cart)
class CartAdmin(ModelAdmin):
    list_display = ("user", "item_count", "unit_count", "updated_at", "created_at")
    list_display_links = ("user",)
    list_select_related = ("user",)
    search_fields = ("user__email", "user__first_name", "user__last_name", "items__product__sku")
    date_hierarchy = "updated_at"
    ordering = ("-updated_at",)
    readonly_fields = ("created_at", "updated_at")
    empty_value_display = "—"
    list_per_page = 25
    save_on_top = True
    inlines = [CartItemInline]
    fieldsets = (
        ("Զամբյուղ", {"fields": ("user", "created_at", "updated_at")}),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("user")
            .annotate(
                item_count=Count("items"),
                unit_count=Sum("items__qty"),
            )
        )

    @display(description="Տողեր", ordering="item_count")
    def item_count(self, obj):
        return obj.item_count or 0

    @display(description="Հատ", ordering="unit_count")
    def unit_count(self, obj):
        return obj.unit_count or 0
