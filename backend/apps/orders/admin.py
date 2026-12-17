from django.contrib import admin
from django.utils import timezone
from unfold.admin import ModelAdmin, TabularInline
from unfold.decorators import action, display

from .models import Order, OrderLine


class OrderLineInline(TabularInline):
    model = OrderLine
    extra = 0
    can_delete = False
    fields = ("sku", "name", "qty", "price", "line_total")
    readonly_fields = ("sku", "name", "qty", "price", "line_total")

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(ModelAdmin):
    list_display = (
        "bill_no",
        "customer",
        "status_label",
        "payment_label",
        "amount_amd",
        "email",
        "created_at",
        "cash_checked_at",
    )
    list_display_links = ("bill_no", "customer")
    list_filter = ("status", "payment", "created_at")
    list_filter_submit = True
    list_select_related = ("user",)
    date_hierarchy = "created_at"
    search_fields = (
        "bill_no",
        "email",
        "name",
        "user__email",
        "idram_trans_id",
        "items__sku",
    )
    autocomplete_fields = ("user",)
    ordering = ("-created_at",)
    empty_value_display = "—"
    save_on_top = True
    readonly_fields = (
        "bill_no",
        "amount",
        "created_at",
        "paid_at",
        "idram_trans_id",
        "cash_checked_at",
    )
    inlines = [OrderLineInline]
    actions = ("mark_paid", "mark_cancelled")
    fieldsets = (
        (
            "Պատվեր",
            {
                "fields": (
                    "bill_no",
                    "status",
                    "payment",
                    "amount",
                    "created_at",
                    "paid_at",
                    "cash_checked_at",
                )
            },
        ),
        ("Հաճախորդ", {"fields": ("user", "name", "email")}),
        (
            "Վճարում",
            {
                "fields": ("idram_trans_id",),
                "description": "Idram-ի գործարքի համարը լրացվում է, երբ վճարումը հաջողվում է։",
            },
        ),
    )

    @display(description="Հաճախորդ", ordering="name")
    def customer(self, obj):
        return obj.name or obj.email

    @display(description="Գումար", ordering="amount")
    def amount_amd(self, obj):
        return f"{obj.amount:,.2f} դրամ"

    @display(
        description="Կարգավիճակ",
        ordering="status",
        label={
            Order.STATUS_PAID: "success",
            Order.STATUS_PENDING: "warning",
            Order.STATUS_CANCELLED: "danger",
        },
    )
    def status_label(self, obj):
        return obj.status, obj.get_status_display()

    @display(
        description="Վճարում",
        ordering="payment",
        label={
            Order.PAYMENT_CARD: "info",
            Order.PAYMENT_CASH: "success",
        },
    )
    def payment_label(self, obj):
        return obj.payment, obj.get_payment_display()

    @action(description="Նշել ընտրված սպասող պատվերները որպես վճարված")
    def mark_paid(self, request, queryset):
        now = timezone.now()
        updated = 0
        for order in queryset.filter(status=Order.STATUS_PENDING):
            order.status = Order.STATUS_PAID
            if order.paid_at is None:
                order.paid_at = now
            order.save(update_fields=("status", "paid_at"))
            updated += 1
        self.message_user(request, f"{updated} սպասող պատվեր նշվել է որպես վճարված։")

    @action(description="Չեղարկել ընտրված սպասող պատվերները")
    def mark_cancelled(self, request, queryset):
        updated = queryset.filter(status=Order.STATUS_PENDING).update(
            status=Order.STATUS_CANCELLED
        )
        self.message_user(request, f"Չեղարկվել է {updated} սպասող պատվեր։")
