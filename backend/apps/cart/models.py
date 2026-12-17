from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class Cart(models.Model):
    """The one open cart for a user. Line prices stay on the product until checkout."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cart",
        verbose_name="Օգտատեր",
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Ստեղծվել է")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Թարմացվել է")

    class Meta:
        verbose_name = "Զամբյուղ"
        verbose_name_plural = "Զամբյուղներ"

    def __str__(self):
        return f"Cart for {self.user}"


class CartItem(models.Model):
    cart = models.ForeignKey(
        Cart,
        on_delete=models.CASCADE,
        related_name="items",
    )
    product = models.ForeignKey(
        "catalog.Product",
        on_delete=models.PROTECT,
        related_name="cart_items",
        verbose_name="Ապրանք",
    )
    qty = models.PositiveIntegerField(validators=[MinValueValidator(1)], verbose_name="Քանակ")

    class Meta:
        ordering = ("id",)
        verbose_name = "Զամբյուղի տող"
        verbose_name_plural = "Զամբյուղի տողեր"
        constraints = [
            models.UniqueConstraint(
                fields=("cart", "product"),
                name="unique_cart_product",
            ),
        ]

    def __str__(self):
        return f"{self.product} × {self.qty}"
