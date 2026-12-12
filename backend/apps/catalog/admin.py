from django.contrib import admin
from django.db.models import Count
from django.utils.html import format_html
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import action, display

from .models import (
    Category,
    CategoryTranslation,
    Product,
    ProductImage,
    ProductTranslation,
    Store,
)


def preferred_translation(rows, attr="name"):
    by_language = {row.language: getattr(row, attr, "") for row in rows}
    for code in ("en", "ru", "am"):
        text = str(by_language.get(code) or "").strip()
        if text:
            return text
    return ""


class CategoryTranslationInline(TabularInline):
    model = CategoryTranslation
    extra = 0
    min_num = 3
    max_num = 3
    fields = ("language", "name")


class ProductTranslationInline(TabularInline):
    model = ProductTranslation
    extra = 0
    min_num = 3
    max_num = 3
    fields = ("language", "name", "description")


class ProductImageInline(TabularInline):
    model = ProductImage
    extra = 0
    fields = ("image", "alt", "order")
    ordering = ("order", "id")


class ProductStoreFilter(admin.SimpleListFilter):
    """List filter titled ``store``. Products inherit the shop from their category."""

    title = "store"
    parameter_name = "store"

    def lookups(self, request, model_admin):
        return Store.choices

    def queryset(self, request, queryset):
        value = self.value()
        if value in Store.values:
            return queryset.filter(category__store=value)
        return queryset


@admin.register(Category)
class CategoryAdmin(ModelAdmin):
    list_display = ("display_name", "slug", "store", "parent", "product_count")
    list_display_links = ("display_name", "slug")
    list_filter = ("store",)
    list_filter_submit = True
    search_fields = ("slug", "translations__name")
    autocomplete_fields = ("parent",)
    list_select_related = ("parent",)
    empty_value_display = "—"
    inlines = [CategoryTranslationInline]
    fieldsets = (
        ("Category", {"fields": ("store", "slug", "parent")}),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("parent")
            .prefetch_related("translations")
            .annotate(product_count=Count("products"))
        )

    @display(description="Name", ordering="slug")
    def display_name(self, obj):
        return preferred_translation(obj.translations.all()) or obj.slug

    @display(description="Products", ordering="product_count")
    def product_count(self, obj):
        return obj.product_count


@admin.register(Product)
class ProductAdmin(ModelAdmin):
    list_display = (
        "thumbnail",
        "sku",
        "display_name",
        "category",
        "store",
        "price_amd",
        "is_published",
    )
    list_display_links = ("sku", "display_name")
    list_editable = ("is_published",)
    list_filter = (ProductStoreFilter, "is_published", "category")
    list_filter_submit = True
    list_select_related = ("category",)
    search_fields = ("sku", "translations__name", "translations__description")
    autocomplete_fields = ("category",)
    empty_value_display = "—"
    save_on_top = True
    warn_unsaved_form = True
    inlines = [ProductTranslationInline, ProductImageInline]
    actions = ("publish_products", "unpublish_products")
    fieldsets = (
        (
            "Catalog",
            {"fields": ("sku", "category", "price", "is_published")},
        ),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("category")
            .prefetch_related("translations", "images")
        )

    @display(description="Name", ordering="sku")
    def display_name(self, obj):
        return preferred_translation(obj.translations.all()) or obj.sku

    @display(description="Store", ordering="category__store")
    def store(self, obj):
        return obj.category.get_store_display()

    @display(description="Price", ordering="price")
    def price_amd(self, obj):
        return f"{obj.price:,.2f} AMD"

    @display(description="Image")
    def thumbnail(self, obj):
        image = next((row for row in obj.images.all() if row.image), None)
        if image is None:
            return "—"
        return format_html(
            '<img src="{}" alt="" width="40" height="40" style="width:40px;height:40px;object-fit:cover;border-radius:6px;" />',
            image.image.url,
        )

    @action(description="Publish selected products")
    def publish_products(self, request, queryset):
        updated = queryset.update(is_published=True)
        self.message_user(request, f"Published {updated} product(s).")

    @action(description="Hide selected products")
    def unpublish_products(self, request, queryset):
        updated = queryset.update(is_published=False)
        self.message_user(request, f"Hidden {updated} product(s).")
