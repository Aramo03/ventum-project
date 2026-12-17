from django.conf import settings
from django.db import models


class Order(models.Model):
    STATUS_PENDING = 'pending'
    STATUS_PAID = 'paid'
    STATUS_CANCELLED = 'cancelled'
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Սպասում է'),
        (STATUS_PAID, 'Վճարված'),
        (STATUS_CANCELLED, 'Չեղարկված'),
    ]
    PAYMENT_CARD = 'card'
    PAYMENT_CASH = 'cash'
    PAYMENT_CHOICES = [
        (PAYMENT_CARD, 'Քարտ'),
        (PAYMENT_CASH, 'Կանխիկ'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders', verbose_name='Հաճախորդ')
    bill_no = models.CharField(max_length=64, unique=True, verbose_name='Հաշվի համար')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING, verbose_name='Կարգավիճակ')
    payment = models.CharField(max_length=16, choices=PAYMENT_CHOICES, default=PAYMENT_CARD, verbose_name='Վճարում')
    amount = models.DecimalField(max_digits=12, decimal_places=2, verbose_name='Գումար')
    email = models.EmailField(verbose_name='Էլ. փոստ')
    name = models.CharField(max_length=255, verbose_name='Անուն')
    idram_trans_id = models.CharField(max_length=128, blank=True, null=True, verbose_name='Idram գործարք')
    paid_at = models.DateTimeField(blank=True, null=True, verbose_name='Վճարվել է')
    cash_checked_at = models.DateTimeField(blank=True, null=True, verbose_name='Կանխիկը ստուգվել է')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Ստեղծվել է')

    def __str__(self):
        return f"{self.bill_no} ({self.status})"


class OrderLine(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    sku = models.CharField(max_length=64, verbose_name='Արտիկուլ')
    name = models.CharField(max_length=255, verbose_name='Անուն')
    qty = models.PositiveIntegerField(default=1, verbose_name='Քանակ')
    price = models.DecimalField(max_digits=12, decimal_places=2, verbose_name='Գին')
    line_total = models.DecimalField(max_digits=12, decimal_places=2, verbose_name='Տողի գումար')

    def __str__(self):
        return f"{self.sku} x {self.qty} for {self.order.bill_no}"
