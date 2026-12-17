import json
from datetime import timedelta
from decimal import Decimal

from django.db.models import Count, Sum
from django.templatetags.static import static
from django.db.models.functions import TruncDate
from django.urls import reverse
from django.utils import timezone

from apps.cart.models import Cart
from apps.catalog.models import Category, Product, Store
from apps.content.models import HomeBlock
from apps.leads.models import NewsletterSubscriber, WholesaleInquiry
from apps.orders.models import Order, OrderLine

from .models import User


def studio_stylesheet(request):
    return static("admin/studio.css")


def pending_orders_badge(request):
    count = Order.objects.filter(status=Order.STATUS_PENDING).count()
    return str(count) if count else ""


def hidden_products_badge(request):
    count = Product.objects.filter(is_published=False).count()
    return str(count) if count else ""


def wholesale_badge(request):
    cutoff = timezone.now() - timedelta(days=7)
    count = WholesaleInquiry.objects.filter(created_at__gte=cutoff).count()
    return str(count) if count else ""


def navigation(request):
    return [
        {
            "title": "Ստուդիա",
            "separator": True,
            "items": [
                {
                    "title": "Վահանակ",
                    "icon": "dashboard",
                    "link": "/api/admin/",
                },
                {
                    "title": "Վերլուծություն",
                    "icon": "monitoring",
                    "link": "/api/admin/analytics/",
                },
            ],
        },
        {
            "title": "Կատալոգ",
            "separator": True,
            "items": [
                {
                    "title": "Ապրանքներ",
                    "icon": "inventory_2",
                    "link": "/api/admin/catalog/product/",
                    "badge": "apps.accounts.cms.hidden_products_badge",
                },
                {
                    "title": "Կատեգորիաներ",
                    "icon": "category",
                    "link": "/api/admin/catalog/category/",
                },
            ],
        },
        {
            "title": "Վաճառք",
            "separator": True,
            "items": [
                {
                    "title": "Պատվերներ",
                    "icon": "receipt_long",
                    "link": "/api/admin/orders/order/",
                    "badge": "apps.accounts.cms.pending_orders_badge",
                },
                {
                    "title": "Բաց զամբյուղներ",
                    "icon": "shopping_cart",
                    "link": "/api/admin/cart/cart/",
                },
            ],
        },
        {
            "title": "Հաճախորդներ",
            "separator": True,
            "items": [
                {
                    "title": "Լրատու",
                    "icon": "mail",
                    "link": "/api/admin/leads/newslettersubscriber/",
                },
                {
                    "title": "Մեծածախ",
                    "icon": "business",
                    "link": "/api/admin/leads/wholesaleinquiry/",
                    "badge": "apps.accounts.cms.wholesale_badge",
                },
            ],
        },
        {
            "title": "Բովանդակություն",
            "separator": True,
            "items": [
                {
                    "title": "Գլխավոր էջ",
                    "icon": "web",
                    "link": "/api/admin/content/homeblock/",
                },
            ],
        },
        {
            "title": "Մուտք",
            "separator": True,
            "items": [
                {
                    "title": "Օգտատերեր",
                    "icon": "person",
                    "link": "/api/admin/accounts/user/",
                },
                {
                    "title": "Խմբեր",
                    "icon": "groups",
                    "link": "/api/admin/auth/group/",
                },
            ],
        },
    ]


def _money(value):
    amount = Decimal(value or 0)
    return f"{amount:,.2f}"


def _preferred(rows, attr):
    by_language = {row.language: getattr(row, attr, "") for row in rows}
    for code in ("en", "ru", "am"):
        text = str(by_language.get(code) or "").strip()
        if text:
            return text
    return ""


def _chart(labels, datasets):
    return json.dumps({"labels": labels, "datasets": datasets})


def _daily(days):
    start = timezone.localdate() - timedelta(days=days - 1)
    labels = []
    keys = []
    for offset in range(days):
        day = start + timedelta(days=offset)
        keys.append(day)
        labels.append(day.strftime("%d %b"))

    paid = {day: Decimal("0") for day in keys}
    created = {day: 0 for day in keys}
    rows = (
        Order.objects.filter(created_at__date__gte=start)
        .annotate(day=TruncDate("created_at"))
        .values("day", "status")
        .annotate(total=Sum("amount"), count=Count("id"))
    )
    for row in rows:
        day = row["day"]
        if day not in created:
            continue
        created[day] += row["count"] or 0
        if row["status"] == Order.STATUS_PAID:
            paid[day] += row["total"] or 0

    return labels, [float(paid[day]) for day in keys], [created[day] for day in keys]


def studio_context(days=14):
    days = 30 if days == 30 else 7 if days == 7 else 14
    labels, paid_series, order_series = _daily(days)
    paid_total = Order.objects.filter(status=Order.STATUS_PAID).aggregate(total=Sum("amount"))["total"] or 0
    orders_total = Order.objects.count()
    pending = Order.objects.filter(status=Order.STATUS_PENDING).count()
    paid_count = Order.objects.filter(status=Order.STATUS_PAID).count()
    cancelled = Order.objects.filter(status=Order.STATUS_CANCELLED).count()
    published = Product.objects.filter(is_published=True).count()
    hidden = Product.objects.filter(is_published=False).count()
    max_status = max(pending, paid_count, cancelled, 1)

    stores = []
    for store_value, store_name in Store.choices:
        products = Product.objects.filter(category__store=store_value)
        stores.append({
            "name": store_name,
            "published": products.filter(is_published=True).count(),
            "hidden": products.filter(is_published=False).count(),
            "categories": Category.objects.filter(store=store_value).count(),
        })

    recent_orders = []
    for order in Order.objects.select_related("user").order_by("-created_at")[:8]:
        recent_orders.append({
            "bill_no": order.bill_no,
            "name": order.name or order.email,
            "status": order.get_status_display(),
            "payment": order.get_payment_display(),
            "amount": _money(order.amount),
            "url": reverse("admin:orders_order_change", args=[order.pk]),
        })

    recent_products = []
    product_rows = (
        Product.objects.select_related("category")
        .prefetch_related("translations", "images")
        .order_by("-id")[:6]
    )
    for product in product_rows:
        image = next((row.image for row in product.images.all() if row.image), None)
        recent_products.append({
            "sku": product.sku,
            "name": _preferred(product.translations.all(), "name") or product.sku,
            "store": product.category.get_store_display(),
            "price": _money(product.price),
            "live": product.is_published,
            "image": image.url if image else "",
            "url": reverse("admin:catalog_product_change", args=[product.pk]),
        })

    home_blocks = []
    for block in HomeBlock.objects.prefetch_related("translations").order_by("order", "id")[:6]:
        home_blocks.append({
            "slot": block.get_slot_display(),
            "title": _preferred(block.translations.all(), "title") or "Անվերնագիր",
            "text": _preferred(block.translations.all(), "text"),
            "url": reverse("admin:content_homeblock_change", args=[block.pk]),
        })

    top_lines = list(
        OrderLine.objects.values("sku", "name")
        .annotate(units=Sum("qty"), revenue=Sum("line_total"))
        .order_by("-revenue")[:5]
    )
    for line in top_lines:
        line["revenue"] = _money(line["revenue"])

    week_ago = timezone.now() - timedelta(days=7)
    return {
        "studio_days": days,
        "revenue_chart": _chart(labels, [{
            "label": "Վճարված, դրամ",
            "data": paid_series,
            "borderColor": "rgb(118, 184, 42)",
            "backgroundColor": "rgba(118, 184, 42, 0.16)",
            "fill": True,
            "tension": 0.35,
        }]),
        "orders_chart": _chart(labels, [{
            "label": "Պատվերներ",
            "data": order_series,
            "backgroundColor": "rgb(63, 92, 56)",
            "borderRadius": 6,
        }]),
        "kpis": [
            {"label": "Վճարված եկամուտ", "value": f"{_money(paid_total)} դրամ", "hint": "Հաստատված պատվերներ", "href": "/api/admin/orders/order/?status__exact=paid", "icon": "payments"},
            {"label": "Պատվերներ", "value": orders_total, "hint": f"{pending} սպասման մեջ", "href": "/api/admin/orders/order/", "icon": "receipt_long"},
            {"label": "Ապրանքներ կայքում", "value": published, "hint": f"{hidden} թաքնված", "href": "/api/admin/catalog/product/", "icon": "inventory_2"},
            {"label": "Բաց զամբյուղներ", "value": Cart.objects.count(), "hint": "Դեռ չի ձևակերպվել", "href": "/api/admin/cart/cart/", "icon": "shopping_cart"},
        ],
        "status_rows": [
            {"title": "Սպասում է", "value": round(pending * 100 / max_status), "description": str(pending)},
            {"title": "Վճարված", "value": round(paid_count * 100 / max_status), "description": str(paid_count)},
            {"title": "Չեղարկված", "value": round(cancelled * 100 / max_status), "description": str(cancelled)},
        ],
        "stores": stores,
        "recent_orders": recent_orders,
        "recent_products": recent_products,
        "home_blocks": home_blocks,
        "top_lines": top_lines,
        "newsletter_total": NewsletterSubscriber.objects.count(),
        "newsletter_recent": NewsletterSubscriber.objects.filter(created_at__gte=week_ago).count(),
        "wholesale_total": WholesaleInquiry.objects.count(),
        "recent_wholesale": WholesaleInquiry.objects.order_by("-created_at")[:5],
        "user_total": User.objects.count(),
        "staff_total": User.objects.filter(is_staff=True).count(),
        "actions": [
            {"title": "Ավելացնել ապրանք", "href": reverse("admin:catalog_product_add"), "icon": "add"},
            {"title": "Ավելացնել կատեգորիա", "href": reverse("admin:catalog_category_add"), "icon": "category"},
            {"title": "Խմբագրել գլխավորը", "href": reverse("admin:content_homeblock_changelist"), "icon": "web"},
            {"title": "Բացել վերլուծությունը", "href": "/api/admin/analytics/", "icon": "monitoring"},
        ],
    }


def dashboard_callback(request, context):
    context.update(studio_context(14))
    context["title"] = "Ստուդիա"
    return context
