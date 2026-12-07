from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.catalog.models import (
    Category,
    CategoryTranslation,
    Product,
    ProductImage,
    ProductTranslation,
)
from apps.core.languages import LANGUAGE_CODES


TEXTILE_STORE = "textile"

CATEGORIES = (
    {
        "slug": "textile-home",
        "names": {
            "am": "Անկողնային սպիտակեղեն",
            "en": "Bed linen",
            "ru": "Постельное бельё",
        },
    },
    {
        "slug": "textile-fabrics",
        "names": {
            "am": "Գործվածքներ",
            "en": "Fabrics",
            "ru": "Ткани",
        },
    },
    {
        "slug": "textile-towels",
        "names": {
            "am": "Սրբիչներ",
            "en": "Towels",
            "ru": "Полотенца",
        },
    },
    {
        "slug": "textile-hotel",
        "names": {
            "am": "Հյուրանոցային տեքստիլ",
            "en": "Hotel textiles",
            "ru": "Текстиль для гостиниц",
        },
    },
    {
        "slug": "textile-curtains",
        "names": {
            "am": "Վարագույրներ",
            "en": "Curtains",
            "ru": "Шторы",
        },
    },
    {
        "slug": "textile-tablecloths",
        "names": {
            "am": "Սփռոցներ",
            "en": "Tablecloths",
            "ru": "Скатерти",
        },
    },
    {
        "slug": "textile-sewing",
        "names": {
            "am": "Կարման պարագաներ",
            "en": "Sewing supplies",
            "ru": "Товары для шитья",
        },
    },
    {
        "slug": "textile-blankets",
        "names": {
            "am": "Վերմակներ",
            "en": "Blankets",
            "ru": "Одеяла",
        },
    },
    {
        "slug": "textile-pillows",
        "names": {
            "am": "Բարձեր",
            "en": "Pillows",
            "ru": "Подушки",
        },
    },
    {
        "slug": "textile-mattresses",
        "names": {
            "am": "Ներքնակներ",
            "en": "Mattresses",
            "ru": "Матрасы",
        },
    },
)

PRODUCTS = (
    {
        "sku": "TEXTILE-HOME-001",
        "category": "textile-home",
        "price": Decimal("32900.00"),
        "image": "textile-home.png",
        "names": {
            "am": "Անկողնային հավաքածու",
            "en": "Bed linen set",
            "ru": "Комплект постельного белья",
        },
        "descriptions": {
            "am": "Բամբե անկողնային սպիտակեղեն Ventum Textile-ից։",
            "en": "Cotton bed linen from Ventum Textile.",
            "ru": "Хлопковое постельное бельё от Ventum Textile.",
        },
    },
    {
        "sku": "TEXTILE-SAMPLE-001",
        "category": "textile-fabrics",
        "price": Decimal("24900.00"),
        "image": "textile-fabrics.png",
        "names": {
            "am": "Բամբային ծածկո",
            "en": "Cotton cover",
            "ru": "Хлопковое покрывало",
        },
        "descriptions": {
            "am": "Մեղմ բամբե գործվածք Ventum Textile-ից։",
            "en": "Soft cotton textile from Ventum Textile.",
            "ru": "Мягкий хлопок от Ventum Textile.",
        },
    },
    {
        "sku": "TEXTILE-TOWELS-001",
        "category": "textile-towels",
        "price": Decimal("8900.00"),
        "image": "textile-towels.png",
        "names": {
            "am": "Լոգանքի սրբիչ",
            "en": "Bath towel",
            "ru": "Банное полотенце",
        },
        "descriptions": {
            "am": "Փափուկ սրբիչ ամենօրյա օգտագործման համար։",
            "en": "Soft towel for everyday use.",
            "ru": "Мягкое полотенце на каждый день.",
        },
    },
    {
        "sku": "TEXTILE-HOTEL-001",
        "category": "textile-hotel",
        "price": Decimal("18900.00"),
        "image": "textile-hotel.png",
        "names": {
            "am": "Հյուրանոցային հավաքածու",
            "en": "Hotel towel set",
            "ru": "Гостиничный комплект",
        },
        "descriptions": {
            "am": "Սպիտակ հյուրանոցային տեքստիլ։",
            "en": "White hospitality textile.",
            "ru": "Белый гостиничный текстиль.",
        },
    },
    {
        "sku": "TEXTILE-CURTAINS-001",
        "category": "textile-curtains",
        "price": Decimal("21900.00"),
        "image": "textile-fabrics.png",
        "names": {
            "am": "Կտավե վարագույր",
            "en": "Linen curtain",
            "ru": "Льняная штора",
        },
        "descriptions": {
            "am": "Թեթև վարագույր պատուհանի համար։",
            "en": "Light curtain for a window.",
            "ru": "Лёгкая штора для окна.",
        },
    },
    {
        "sku": "TEXTILE-TABLE-001",
        "category": "textile-tablecloths",
        "price": Decimal("12900.00"),
        "image": "textile-home.png",
        "names": {
            "am": "Սեղանի սփռոց",
            "en": "Tablecloth",
            "ru": "Скатерть",
        },
        "descriptions": {
            "am": "Սփռոց տնային սեղանի համար։",
            "en": "Cloth for a dining table.",
            "ru": "Скатерть для обеденного стола.",
        },
    },
    {
        "sku": "TEXTILE-SEWING-001",
        "category": "textile-sewing",
        "price": Decimal("4500.00"),
        "image": "textile-towels.png",
        "names": {
            "am": "Կարման հավաքածու",
            "en": "Sewing kit",
            "ru": "Набор для шитья",
        },
        "descriptions": {
            "am": "Հիմնական պարագաներ կարի համար։",
            "en": "Basic supplies for sewing.",
            "ru": "Базовые принадлежности для шитья.",
        },
    },
    {
        "sku": "TEXTILE-BLANKET-001",
        "category": "textile-blankets",
        "price": Decimal("27900.00"),
        "image": "textile-hotel.png",
        "names": {
            "am": "Բամբե վերմակ",
            "en": "Cotton duvet",
            "ru": "Хлопковое одеяло",
        },
        "descriptions": {
            "am": "Թեթև վերմակ ննջասենյակի համար։",
            "en": "Light duvet for the bedroom.",
            "ru": "Лёгкое одеяло для спальни.",
        },
    },
    {
        "sku": "TEXTILE-PILLOW-001",
        "category": "textile-pillows",
        "price": Decimal("9900.00"),
        "image": "textile-home.png",
        "names": {
            "am": "Քնի բարձ",
            "en": "Sleep pillow",
            "ru": "Подушка для сна",
        },
        "descriptions": {
            "am": "Փափուկ բարձ ամենօրյա քնի համար։",
            "en": "Soft pillow for everyday sleep.",
            "ru": "Мягкая подушка для ежедневного сна.",
        },
    },
    {
        "sku": "TEXTILE-MATTRESS-001",
        "category": "textile-mattresses",
        "price": Decimal("15900.00"),
        "image": "textile-fabrics.png",
        "names": {
            "am": "Ներքնակի ծածկ",
            "en": "Mattress protector",
            "ru": "Наматрасник",
        },
        "descriptions": {
            "am": "Պաշտպանիչ ծածկ ներքնակի համար։",
            "en": "Protective cover for a mattress.",
            "ru": "Защитный чехол для матраса.",
        },
    },
)

SEED_DIR = Path(settings.BASE_DIR) / "apps" / "catalog" / "seed_assets"


def _upsert_category_translations(category, names):
    for language in LANGUAGE_CODES:
        CategoryTranslation.objects.update_or_create(
            category=category,
            language=language,
            defaults={"name": names[language]},
        )


def _upsert_product_translations(product, names, descriptions):
    for language in LANGUAGE_CODES:
        ProductTranslation.objects.update_or_create(
            product=product,
            language=language,
            defaults={
                "name": names[language],
                "description": descriptions[language],
            },
        )


def _attach_seed_image(product, image_path, alt):
    image, _created = ProductImage.objects.update_or_create(
        product=product,
        order=0,
        defaults={"alt": alt},
    )
    current_name = Path(image.image.name).name.lower() if image.image else ""
    if current_name and not current_name.startswith("textile-product"):
        return
    with image_path.open("rb") as image_file:
        image.image.save(image_path.name, File(image_file), save=True)


class Command(BaseCommand):
    help = "Seed Textile store categories and sample products (idempotent; does not touch Baby)."

    @transaction.atomic
    def handle(self, *args, **options):
        for spec in PRODUCTS:
            image_path = SEED_DIR / spec["image"]
            if not image_path.is_file():
                raise CommandError(f"Seed image not found: {image_path}")

        categories = {}
        for spec in CATEGORIES:
            existing = Category.objects.filter(slug=spec["slug"]).first()
            if existing is not None and existing.store != TEXTILE_STORE:
                raise CommandError(
                    f"Refusing to change store for existing slug {spec['slug']} "
                    f"(store={existing.store})."
                )
            category, _created = Category.objects.update_or_create(
                slug=spec["slug"],
                defaults={"store": TEXTILE_STORE},
            )
            _upsert_category_translations(category, spec["names"])
            categories[spec["slug"]] = category

        for spec in PRODUCTS:
            category = categories[spec["category"]]
            existing_product = (
                Product.objects.filter(sku=spec["sku"]).select_related("category").first()
            )
            if (
                existing_product is not None
                and existing_product.category.store != TEXTILE_STORE
            ):
                raise CommandError(
                    f"SKU {spec['sku']} belongs to "
                    f"store={existing_product.category.store}; not overwriting."
                )
            product, _created = Product.objects.update_or_create(
                sku=spec["sku"],
                defaults={
                    "category": category,
                    "price": spec["price"],
                    "is_published": True,
                },
            )
            _upsert_product_translations(product, spec["names"], spec["descriptions"])
            _attach_seed_image(product, SEED_DIR / spec["image"], spec["names"]["en"])

        self.stdout.write(
            self.style.SUCCESS(
                f"Textile seed OK: {len(categories)} categories, {len(PRODUCTS)} products."
            )
        )
