from django import forms
from django.contrib import admin
from django.core.exceptions import ValidationError
from django.db.models import Count, Q
from django.forms.models import BaseInlineFormSet
from django.utils.html import format_html
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import action, display

from .models import (
    Category,
    CategoryTranslation,
    Product,
    ProductImage,
    ProductPanel,
    ProductSize,
    ProductTranslation,
    Store,
)
from .page_copy import COPY_NAMES, ProductTranslationForm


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


class ProductTranslationFormSet(BaseInlineFormSet):
    """Make all language tabs available, but require only the Armenian name."""
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        present = set(self.get_queryset().values_list("language", flat=True))
        self.initial_extra = [{"language": code} for code in ("am", "en", "ru") if code not in present]
        self.extra = len(self.initial_extra)

    def _construct_form(self, i, **kwargs):
        if i >= self.initial_form_count():
            index = i - self.initial_form_count()
            if index < len(self.initial_extra) and self.initial_extra[index]["language"] == "am":
                kwargs["empty_permitted"] = False
        return super()._construct_form(i, **kwargs)

    def clean(self):
        super().clean()
        if any(self.errors):
            return
        if not any(
            form.cleaned_data.get("language") == "am" and form.cleaned_data.get("name", "").strip()
            for form in self.forms
        ):
            raise ValidationError("Լրացրեք ապրանքի հայերեն անունը։")


class ProductTranslationInline(TabularInline):
    model = ProductTranslation
    form = ProductTranslationForm
    formset = ProductTranslationFormSet
    can_delete = False
    extra = 0
    min_num = 0
    max_num = 3
    fields = ("language", "name", "description", *COPY_NAMES)

    def get_formset(self, request, obj=None, **kwargs):
        kwargs["validate_max"] = True
        return super().get_formset(request, obj, **kwargs)


class ProductPanelInline(TabularInline):
    model = ProductPanel
    extra = 1
    fields = (
        "order",
        "is_visible",
        "title_am",
        "title_en",
        "title_ru",
        "highlight_am",
        "highlight_en",
        "highlight_ru",
        "body_am",
        "body_en",
        "body_ru",
    )
    ordering = ("order", "id")


class ProductImageInline(TabularInline):
    model = ProductImage
    extra = 0
    min_num = 1

    def get_formset(self, request, obj=None, **kwargs):
        kwargs["validate_min"] = True
        return super().get_formset(request, obj, **kwargs)

    fields = ("image", "alt", "order")
    ordering = ("order", "id")


class ProductSizeFormSet(BaseInlineFormSet):
    def clean(self):
        super().clean()
        defaults = 0
        for form in self.forms:
            if not hasattr(form, "cleaned_data"):
                continue
            data = form.cleaned_data
            if not data or data.get("DELETE"):
                continue
            if data.get("is_default") and data.get("is_visible", True):
                defaults += 1
        if defaults > 1:
            raise ValidationError("Ընտրված կարող է լինել միայն մեկ չափ։")


class ProductSizeInline(TabularInline):
    model = ProductSize
    formset = ProductSizeFormSet
    extra = 0
    fields = ("order", "label_en", "label_ru", "label_am", "is_visible", "is_default")
    ordering = ("order", "id")


class ProductAdminForm(forms.ModelForm):
    class Meta:
        model = Product
        fields = "__all__"

    def clean(self):
        cleaned = super().clean()
        sku = cleaned.get("sku")
        if "sku" not in self.errors and not str(sku or "").strip():
            self.add_error("sku", "skipped")
        if "price" not in self.errors and cleaned.get("price") is None:
            self.add_error("price", "skipped")
        if "category" not in self.errors and not cleaned.get("category"):
            self.add_error("category", "skipped")
        return cleaned


class ProductStoreFilter(admin.SimpleListFilter):
    """List filter titled ``store``. Products inherit the shop from their category."""

    title = "Խանութ"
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
    list_display = ("display_name", "slug", "store_label", "parent", "product_count")
    list_per_page = 25
    list_display_links = ("display_name", "slug")
    list_filter = ("store",)
    list_filter_submit = True
    search_fields = ("slug", "translations__name")
    autocomplete_fields = ("parent",)
    list_select_related = ("parent",)
    empty_value_display = "—"
    inlines = [CategoryTranslationInline]
    fieldsets = (
        ("Կատեգորիա", {"fields": ("store", "slug", "parent")}),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("parent")
            .prefetch_related("translations")
            .annotate(product_count=Count("products"))
        )

    @display(description="Անուն", ordering="slug")
    def display_name(self, obj):
        return preferred_translation(obj.translations.all()) or obj.slug

    @display(description="Ապրանքներ", ordering="product_count")
    def product_count(self, obj):
        return obj.product_count

    @display(
        description="Խանութ",
        ordering="store",
        label={"textile": "info", "baby": "success"},
    )
    def store_label(self, obj):
        return obj.store, obj.get_store_display()


@admin.register(Product)
class ProductAdmin(ModelAdmin):
    list_display = (
        "thumbnail",
        "sku",
        "display_name",
        "category",
        "store",
        "price_amd",
        "visible_sizes",
        "is_published",
        "show_size_guide",
    )
    list_display_links = ("sku", "display_name")
    list_editable = ("is_published", "show_size_guide")
    list_per_page = 25
    list_filter = (ProductStoreFilter, "is_published", "show_size_guide", "category")
    list_filter_submit = True
    list_select_related = ("category",)
    search_fields = ("sku", "translations__name", "translations__description")
    autocomplete_fields = ("category",)
    empty_value_display = "—"
    save_on_top = True
    warn_unsaved_form = True
    form = ProductAdminForm
    change_form_template = "admin/catalog/product/change_form.html"
    inlines = [ProductTranslationInline, ProductImageInline, ProductSizeInline, ProductPanelInline]
    actions = ("publish_products", "unpublish_products")
    fieldsets = (
        (
            "Կատալոգ",
            {"fields": ("sku", "category", "price", "in_stock", "is_published")},
        ),
        (
            "Չափերի ուղեցույց",
            {
                "fields": ("show_size_guide",),
                "description": "Անջատեք, որպեսզի չափերի ուղեցույցի հղումը չերևա։ Ամեն չափ ներքևի տող է. հանեք «Ցույց տալ»-ը, և այդ չափը կվերանա էջից։",
            },
        ),
    )

    def get_queryset(self, request):
        return (
            super()
            .get_queryset(request)
            .select_related("category")
            .prefetch_related("translations", "images", "sizes", "panels")
            .annotate(visible_size_count=Count("sizes", filter=Q(sizes__is_visible=True)))
        )

    @display(description="Անուն", ordering="sku")
    def display_name(self, obj):
        return preferred_translation(obj.translations.all()) or obj.sku

    @display(description="Խանութ", ordering="category__store")
    def store(self, obj):
        return obj.category.get_store_display()

    @display(description="Գին", ordering="price")
    def price_amd(self, obj):
        return f"{obj.price:,.2f} դրամ"

    @display(description="Չափեր", ordering="visible_size_count")
    def visible_sizes(self, obj):
        return getattr(obj, "visible_size_count", None) or obj.sizes.filter(is_visible=True).count()

    @display(description="Նկար")
    def thumbnail(self, obj):
        image = next((row for row in obj.images.all() if row.image), None)
        if image is None:
            return "—"
        return format_html(
            '<img src="{}" alt="" width="40" height="40" style="width:40px;height:40px;object-fit:cover;border-radius:6px;" />',
            image.image.url,
        )

    @action(description="Հրապարակել ընտրված ապրանքները")
    def publish_products(self, request, queryset):
        updated = queryset.update(is_published=True)
        self.message_user(request, f"Հրապարակվել է {updated} ապրանք։")

    @action(description="Թաքցնել ընտրված ապրանքները")
    def unpublish_products(self, request, queryset):
        updated = queryset.update(is_published=False)
        self.message_user(request, f"Թաքցվել է {updated} ապրանք։")
