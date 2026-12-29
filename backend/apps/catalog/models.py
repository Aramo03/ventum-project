from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models

from apps.core.models import BaseTranslation


class Store(models.TextChoices):
    TEXTILE = "textile", "Տեքստիլ"
    BABY = "baby", "Մանկական"


class Category(models.Model):
    """One catalog tree for both shops. ``store`` is exactly ``textile`` or ``baby``."""

    parent = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="children",
        verbose_name="Ծնող",
    )
    store = models.CharField(max_length=16, choices=Store.choices, db_index=True, verbose_name="Խանութ")
    slug = models.SlugField(max_length=255, unique=True, verbose_name="Հասցե")

    class Meta:
        ordering = ("store", "slug")
        verbose_name = "Կատեգորիա"
        verbose_name_plural = "Կատեգորիաներ"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(store__in=Store.values),
                name="category_store_is_textile_or_baby",
            ),
        ]

    def __str__(self):
        return self.slug


class CategoryTranslation(BaseTranslation):
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="translations",
    )
    name = models.CharField(max_length=255, verbose_name="Անուն")

    class Meta:
        ordering = ("language",)
        verbose_name = "Կատեգորիայի թարգմանություն"
        verbose_name_plural = "Կատեգորիայի թարգմանություններ"
        constraints = [
            models.UniqueConstraint(
                fields=("category", "language"),
                name="unique_category_translation_language",
            ),
        ]

    def __str__(self):
        return f"{self.category} — {self.language}"


class Product(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
        verbose_name="Կատեգորիա",
    )
    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal("0"))],
        verbose_name="Գին (դրամ)",
        help_text="Գինը հայկական դրամով։",
    )
    in_stock = models.BooleanField(
        default=True,
        verbose_name="Առկա է",
        help_text="Անջատեք, եթե ապրանքն այս պահին առկա չէ։",
    )
    sku = models.CharField(max_length=64, unique=True, verbose_name="Արտիկուլ")
    is_published = models.BooleanField(default=False, verbose_name="Կայքում")
    show_size_guide = models.BooleanField(
        default=True,
        verbose_name="Չափերի ուղեցույց",
        help_text="Միացրեք, որպեսզի ապրանքի էջում երևա չափերի ուղեցույցի հղումը։",
    )
    show_maker = models.BooleanField(
        default=True,
        verbose_name="Ցույց տալ արտադրողին",
        help_text="Անջատեք, որպեսզի ներքևի ձախ տեքստը չերևա։",
    )
    show_help = models.BooleanField(
        default=True,
        verbose_name="Ցույց տալ օգնությունը",
        help_text="Անջատեք, որպեսզի «Օգնության կարիք ունե՞ք» տողը չերևա։",
    )

    class Meta:
        ordering = ("sku",)
        verbose_name = "Ապրանք"
        verbose_name_plural = "Ապրանքներ"

    def __str__(self):
        return self.sku

    def get_absolute_url(self):
        from django.conf import settings

        return f"{settings.FRONTEND_URL.rstrip('/')}/product/{self.sku}"


class ProductTranslation(BaseTranslation):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="translations",
    )
    name = models.CharField(max_length=255, blank=True, verbose_name="Անուն")
    description = models.TextField(blank=True, verbose_name="Նկարագրություն")
    copy = models.JSONField(default=dict, blank=True, verbose_name="Էջի տեքստեր")

    class Meta:
        ordering = ("language",)
        verbose_name = "Ապրանքի թարգմանություն"
        verbose_name_plural = "Ապրանքի թարգմանություններ"
        constraints = [
            models.UniqueConstraint(
                fields=("product", "language"),
                name="unique_product_translation_language",
            ),
        ]

    def __str__(self):
        return f"{self.product} — {self.language}"


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="images",
    )
    image = models.ImageField(upload_to="catalog/products/", verbose_name="Նկար")
    alt = models.CharField(max_length=255, blank=True, verbose_name="Նկարի տեքստ")
    order = models.PositiveIntegerField(default=0, verbose_name="Հերթ")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Ապրանքի նկար"
        verbose_name_plural = "Ապրանքի նկարներ"

    def __str__(self):
        return f"{self.product} #{self.order}"


class ProductSize(models.Model):
    """One size button on the product page. Hide a row to remove that size."""

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="sizes",
    )
    label_en = models.CharField(max_length=80, verbose_name="Անգլերեն")
    label_ru = models.CharField(max_length=80, blank=True, verbose_name="Ռուսերեն")
    label_am = models.CharField(max_length=80, blank=True, verbose_name="Հայերեն")
    is_visible = models.BooleanField(
        default=True,
        verbose_name="Ցույց տալ",
        help_text="Անջատեք, որպեսզի այս չափը չերևա կայքում։",
    )
    is_default = models.BooleanField(
        default=False,
        verbose_name="Ընտրված",
        help_text="Էջը բացելիս արդեն ընտրված չափը։ Միայն մեկը։",
    )
    order = models.PositiveIntegerField(default=0, verbose_name="Հերթ")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Չափ"
        verbose_name_plural = "Չափեր"
        constraints = [
            models.UniqueConstraint(
                fields=("product",),
                condition=models.Q(is_default=True),
                name="one_default_size_per_product",
            ),
        ]

    def __str__(self):
        return self.label_en or self.label_ru or self.label_am or f"Size {self.pk}"

    def save(self, *args, **kwargs):
        if not self.is_visible:
            self.is_default = False
        super().save(*args, **kwargs)
        if self.is_default:
            (
                ProductSize.objects.filter(product_id=self.product_id, is_default=True)
                .exclude(pk=self.pk)
                .update(is_default=False)
            )

    def label_for(self, language):
        by_language = {
            "en": self.label_en,
            "ru": self.label_ru,
            "am": self.label_am,
        }
        for code in (language, "en", "ru", "am"):
            text = str(by_language.get(code) or "").strip()
            if text:
                return text
        return ""


class ProductPanel(models.Model):
    """Extra card under the story. Add, hide, or delete it from the product editor."""

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="panels",
    )
    order = models.PositiveIntegerField(default=0, verbose_name="Հերթ")
    is_visible = models.BooleanField(default=True, verbose_name="Ցույց տալ")
    title_am = models.CharField(max_length=255, blank=True, verbose_name="Վերնագիր (HY)")
    title_en = models.CharField(max_length=255, blank=True, verbose_name="Վերնագիր (EN)")
    title_ru = models.CharField(max_length=255, blank=True, verbose_name="Վերնագիր (RU)")
    highlight_am = models.CharField(max_length=255, blank=True, verbose_name="Շեշտ (HY)")
    highlight_en = models.CharField(max_length=255, blank=True, verbose_name="Շեշտ (EN)")
    highlight_ru = models.CharField(max_length=255, blank=True, verbose_name="Շեշտ (RU)")
    body_am = models.TextField(blank=True, verbose_name="Տեքստ (HY)")
    body_en = models.TextField(blank=True, verbose_name="Տեքստ (EN)")
    body_ru = models.TextField(blank=True, verbose_name="Տեքստ (RU)")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Մանրամասն քարտ"
        verbose_name_plural = "Մանրամասն քարտեր"

    def __str__(self):
        return self.title_en or self.title_am or self.title_ru or f"Քարտ {self.pk}"

    def text_for(self, language, field):
        by_language = {
            "am": getattr(self, f"{field}_am", ""),
            "en": getattr(self, f"{field}_en", ""),
            "ru": getattr(self, f"{field}_ru", ""),
        }
        for code in (language, "en", "ru", "am"):
            text = str(by_language.get(code) or "").strip()
            if text:
                return text
        return ""
