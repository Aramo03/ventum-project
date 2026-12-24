from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("catalog", "0004_product_section_toggles"),
    ]

    operations = [
        migrations.AddField(
            model_name="product",
            name="in_stock",
            field=models.BooleanField(
                default=True,
                help_text="Անջատեք, եթե ապրանքն այս պահին առկա չէ։",
                verbose_name="Առկա է",
            ),
        ),
    ]
