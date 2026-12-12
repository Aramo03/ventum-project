from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("orders", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="order",
            name="payment",
            field=models.CharField(
                choices=[("card", "Card"), ("cash", "Cash")],
                default="card",
                max_length=16,
            ),
        ),
    ]
