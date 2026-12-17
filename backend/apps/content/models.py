from django.db import models

from apps.core.models import BaseTranslation


class HomeBlock(models.Model):
    class SlotChoices(models.TextChoices):
        HERO = "hero", "Գլխավոր կադր"
        STORES = "stores", "Խանութներ"

    slot = models.CharField(max_length=20, choices=SlotChoices.choices, verbose_name="Տեղ")
    order = models.PositiveIntegerField(default=0, verbose_name="Հերթ")

    class Meta:
        ordering = ("order", "id")
        verbose_name = "Գլխավորի բլոկ"
        verbose_name_plural = "Գլխավորի բլոկներ"

    def __str__(self):
        return f"{self.get_slot_display()} (#{self.order})"


class HomeBlockTranslation(BaseTranslation):
    home_block = models.ForeignKey(
        HomeBlock,
        on_delete=models.CASCADE,
        related_name="translations",
    )
    title = models.CharField(max_length=255, verbose_name="Վերնագիր")
    text = models.TextField(verbose_name="Տեքստ")

    class Meta:
        ordering = ("language",)
        verbose_name = "Գլխավորի թարգմանություն"
        verbose_name_plural = "Գլխավորի թարգմանություններ"
        constraints = [
            models.UniqueConstraint(
                fields=("home_block", "language"),
                name="unique_homeblock_translation_language",
            ),
        ]

    def __str__(self):
        return f"{self.home_block} — {self.language}"
