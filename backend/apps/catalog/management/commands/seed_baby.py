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


BABY_STORE = "baby"

CATEGORIES = (
    {
        "slug": "baby-care",
        "names": {
            "am": "Մանկական հագուստ",
            "en": "Baby apparel",
            "ru": "Одежда для малышей",
        },
    },
    {
        "slug": "baby-newborn",
        "names": {
            "am": "Նորածնի հավաքածուներ",
            "en": "Newborn sets",
            "ru": "Комплекты для новорождённых",
        },
    },
    {
        "slug": "baby-bedding",
        "names": {
            "am": "Մանկական մահճակալներ",
            "en": "Nursery cribs",
            "ru": "Кроватки",
        },
    },
    {
        "slug": "baby-strollers",
        "names": {
            "am": "Մանկասայլակներ",
            "en": "Strollers",
            "ru": "Коляски",
        },
    },
    {
        "slug": "baby-chairs",
        "names": {
            "am": "Կերակրման աթոռներ",
            "en": "High chairs",
            "ru": "Стульчики для кормления",
        },
    },
)

PRODUCTS = (
    {
        "sku": "BABY-CARE-001",
        "category": "baby-care",
        "price": Decimal("18900.00"),
        "image": "baby-care.png",
        "names": {
            "am": "Բամբակե ժակետ և կոշիկներ",
            "en": "Knit cardigan and booties",
            "ru": "Вязаный кардиган и пинетки",
        },
        "descriptions": {
            "am": "Փափուկ բամբակե հագուստ առաջին զբոսանքների համար։",
            "en": "Soft cotton clothing for the first outings.",
            "ru": "Мягкая хлопковая одежда для первых прогулок.",
        },
    },
    {
        "sku": "BABY-NEWBORN-001",
        "category": "baby-newborn",
        "price": Decimal("24900.00"),
        "image": "baby-newborn.png",
        "names": {
            "am": "Նորածնի բամբակե հավաքածու",
            "en": "Newborn cotton set",
            "ru": "Хлопковый набор для новорождённого",
        },
        "descriptions": {
            "am": "Բոդի, գլխարկ և ծածկոց՝ առաջին օրերի համար։",
            "en": "Bodysuit, hat, and wrap for the first days.",
            "ru": "Боди, шапочка и пелёнка для первых дней.",
        },
    },
    {
        "sku": "BABY-SAMPLE-001",
        "category": "baby-bedding",
        "price": Decimal("89000.00"),
        "image": "baby-bedding.png",
        "names": {
            "am": "Փայտե մանկական մահճակալ",
            "en": "Wooden nursery crib",
            "ru": "Деревянная детская кроватка",
        },
        "descriptions": {
            "am": "Հանգիստ փայտե մահճակալ՝ բամբակե անկողնով։",
            "en": "A quiet wooden crib with cotton bedding.",
            "ru": "Спокойная деревянная кроватка с хлопковым бельём.",
        },
    },
    {
        "sku": "BABY-STROLLER-001",
        "category": "baby-strollers",
        "price": Decimal("159000.00"),
        "image": "baby-strollers.png",
        "names": {
            "am": "Քաղաքային մանկասայլակ",
            "en": "City stroller",
            "ru": "Городская коляска",
        },
        "descriptions": {
            "am": "Թեթև մանկասայլակ ամենօրյա զբոսանքի համար։",
            "en": "A light stroller for everyday walks.",
            "ru": "Лёгкая коляска для ежедневных прогулок.",
        },
    },
    {
        "sku": "BABY-CHAIR-001",
        "category": "baby-chairs",
        "price": Decimal("84900.00"),
        "image": "baby-chairs.png",
        "names": {
            "am": "Փայտե կերակրման աթոռ",
            "en": "Wooden high chair",
            "ru": "Деревянный стульчик для кормления",
        },
        "descriptions": {
            "am": "Կայուն աթոռ՝ փափուկ նստատեղով։",
            "en": "A steady chair with a soft seat.",
            "ru": "Устойчивый стульчик с мягким сиденьем.",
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
    if current_name and not current_name.startswith("baby-product"):
        return
    with image_path.open("rb") as image_file:
        image.image.save(image_path.name, File(image_file), save=True)


class Command(BaseCommand):
    help = "Seed Baby store categories and sample products (idempotent; does not touch Textile)."

    @transaction.atomic
    def handle(self, *args, **options):
        for spec in PRODUCTS:
            image_path = SEED_DIR / spec["image"]
            if not image_path.is_file():
                raise CommandError(f"Seed image not found: {image_path}")

        categories = {}
        for spec in CATEGORIES:
            existing = Category.objects.filter(slug=spec["slug"]).first()
            if existing is not None and existing.store != BABY_STORE:
                raise CommandError(
                    f"Refusing to change store for existing slug {spec['slug']} "
                    f"(store={existing.store})."
                )
            category, _created = Category.objects.update_or_create(
                slug=spec["slug"],
                defaults={"store": BABY_STORE},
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
                and existing_product.category.store != BABY_STORE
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
                f"Baby seed OK: {len(categories)} categories, {len(PRODUCTS)} products."
            )
        )
