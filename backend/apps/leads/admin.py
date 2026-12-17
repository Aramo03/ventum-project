from django.contrib import admin
from unfold.admin import ModelAdmin
from unfold.decorators import display

from .models import NewsletterSubscriber, WholesaleInquiry


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(ModelAdmin):
    list_display = ("email", "created_at")
    list_per_page = 50
    list_display_links = ("email",)
    search_fields = ("email",)
    date_hierarchy = "created_at"
    ordering = ("-created_at",)
    readonly_fields = ("created_at",)
    fieldsets = (
        ("Բաժանորդ", {"fields": ("email", "created_at")}),
    )


@admin.register(WholesaleInquiry)
class WholesaleInquiryAdmin(ModelAdmin):
    list_display = ("name", "email", "phone", "message_preview", "created_at")
    list_display_links = ("name", "email")
    search_fields = ("name", "email", "phone", "text")
    list_filter = ("created_at",)
    date_hierarchy = "created_at"
    ordering = ("-created_at",)
    empty_value_display = "—"
    readonly_fields = ("created_at",)
    fieldsets = (
        ("Կապ", {"fields": ("name", "phone", "email", "created_at")}),
        ("Հարցում", {"fields": ("text",)}),
    )

    def get_readonly_fields(self, request, obj=None):
        if obj:
            return ("name", "phone", "email", "text", "created_at")
        return ("created_at",)

    @display(description="Հաղորդագրություն")
    def message_preview(self, obj):
        text = " ".join(str(obj.text or "").split())
        if len(text) > 72:
            return f"{text[:69]}…"
        return text or "—"
