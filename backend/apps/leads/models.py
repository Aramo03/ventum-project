from django.db import models

class NewsletterSubscriber(models.Model):
    email = models.EmailField(unique=True, verbose_name="Էլ. փոստ")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Ստեղծվել է")

    class Meta:
        verbose_name = "Բաժանորդ"
        verbose_name_plural = "Բաժանորդներ"
        ordering = ("-created_at",)

    def __str__(self):
        return self.email


class WholesaleInquiry(models.Model):
    name = models.CharField(max_length=255, verbose_name="Անուն")
    phone = models.CharField(max_length=50, verbose_name="Հեռախոս")
    email = models.EmailField(verbose_name="Էլ. փոստ")
    text = models.TextField(verbose_name="Հաղորդագրություն")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Ստեղծվել է")

    class Meta:
        verbose_name = "Մեծածախ հարցում"
        verbose_name_plural = "Մեծածախ հարցումներ"
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.name} ({self.email})"