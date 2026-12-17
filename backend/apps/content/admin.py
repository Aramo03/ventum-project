from django.contrib import admin
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import display

from .models import HomeBlock, HomeBlockTranslation


def preferred_translation(rows, attr="title"):
    by_language = {row.language: getattr(row, attr, "") for row in rows}
    for code in ("en", "ru", "am"):
        text = str(by_language.get(code) or "").strip()
        if text:
            return text
    return ""


class HomeBlockTranslationInline(TabularInline):
    model = HomeBlockTranslation
    extra = 0
    min_num = 3
    max_num = 3
    fields = ("language", "title", "text")


@admin.register(HomeBlock)
class HomeBlockAdmin(ModelAdmin):
    list_display = ("slot_label", "display_title", "preview", "order")
    list_display_links = ("slot_label", "display_title")
    list_per_page = 25
    save_on_top = True
    list_editable = ("order",)
    list_filter = ("slot",)
    ordering = ("order", "id")
    search_fields = ("translations__title", "translations__text")
    empty_value_display = "—"
    inlines = [HomeBlockTranslationInline]
    fieldsets = (
        ("Գլխավորի բլոկ", {"fields": ("slot", "order")}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related("translations")

    @display(description="Վերնագիր", ordering="order")
    def display_title(self, obj):
        return preferred_translation(obj.translations.all()) or "—"

    @display(description="Կայքում")
    def preview(self, obj):
        text = preferred_translation(obj.translations.all(), "text")
        if len(text) > 90:
            return f"{text[:87]}…"
        return text or "—"

    @display(
        description="Տեղ",
        ordering="slot",
        label={"hero": "info", "stores": "success"},
    )
    def slot_label(self, obj):
        return obj.slot, obj.get_slot_display()
