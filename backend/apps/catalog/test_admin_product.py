from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image
from tempfile import TemporaryDirectory

from .models import Category, Product, ProductTranslation
from .page_copy import DEFAULT_COPY


class ProductEditorTests(TestCase):
    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.settings_override = override_settings(MEDIA_ROOT=self.tmp.name)
        self.settings_override.enable()
        self.addCleanup(self.settings_override.disable)
        self.client.force_login(get_user_model().objects.create_superuser("editor@example.test", "test-password"))
        self.category = Category.objects.create(store="textile", slug="editor-test")
        self.add_url = reverse("admin:catalog_product_add")

    def image(self):
        data = BytesIO()
        Image.new("RGB", (8, 8), "white").save(data, "PNG")
        return SimpleUploadedFile("item.png", data.getvalue(), content_type="image/png")

    def form_data(self, url=None):
        response = self.client.get(url or self.add_url)
        self.assertEqual(response.status_code, 200)
        data = {}
        for inline in response.context["inline_admin_formsets"]:
            formset = inline.formset
            for field in formset.management_form:
                data[field.html_name] = field.value()
            for form in formset.forms:
                for field in form:
                    if field.field.disabled:
                        continue
                    value = field.value()
                    if value is True:
                        data[field.html_name] = "on"
                    elif value is not False and value is not None and getattr(field.field.widget, "input_type", "") != "file":
                        data[field.html_name] = value
        data.update({"sku": "EDITOR-001", "category": self.category.pk, "price": "9000", "in_stock": "on", "_save": "Save"})
        return response, data

    def valid_data(self):
        response, data = self.form_data()
        translations = next(inline.formset for inline in response.context["inline_admin_formsets"] if inline.formset.prefix == "translations")
        forms = {form["language"].value(): form for form in translations.forms}
        self.assertEqual(set(forms), {"am", "en", "ru"})
        for lang, form in forms.items():
            self.assertEqual(form["card_label"].value(), DEFAULT_COPY[lang]["card_label"])
            self.assertEqual(form["cash_label"].value(), DEFAULT_COPY[lang]["cash_label"])
            self.assertEqual(form["add_to_cart"].value(), DEFAULT_COPY[lang]["add_to_cart"])
            self.assertFalse(form["description"].field.required)
        data[forms["am"]["name"].html_name] = "Փորձնական ապրանք"
        images = next(inline.formset for inline in response.context["inline_admin_formsets"] if inline.formset.prefix == "images")
        data[images.forms[0]["image"].html_name] = self.image()
        return data, forms

    def test_new_product_accepts_only_required_fields_and_editable_payment_copy(self):
        data, forms = self.valid_data()
        data[forms["ru"]["card_label"].html_name] = "Банковская карта"
        data[forms["ru"]["cash_label"].html_name] = "Оплата наличными"
        response = self.client.post(self.add_url, data)
        if response.status_code != 302:
            self.fail(str(response.context["adminform"].form.errors) + str([(x.formset.prefix, x.formset.errors, x.formset.non_form_errors()) for x in response.context["inline_admin_formsets"]]))
        product = Product.objects.get(sku="EDITOR-001")
        self.assertEqual(product.images.count(), 1)
        self.assertEqual(product.translations.get(language="am").description, "")
        ru = product.translations.get(language="ru")
        self.assertEqual(ru.copy["card_label"], "Банковская карта")
        self.assertEqual(ru.copy["cash_label"], "Оплата наличными")
        product.is_published = True
        product.save()
        response = self.client.get("/api/catalog/products/EDITOR-001/", {"language": "ru"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["name"], "Փորձնական ապրանք")
        self.assertEqual(response.json()["copy"]["card_label"], "Банковская карта")
        self.assertNotIn("color_name", response.json()["copy"])
        self.assertNotIn("size_guide_text", response.json()["copy"])

    def test_missing_name_and_image_prevent_save(self):
        data, forms = self.valid_data()
        data[forms["am"]["name"].html_name] = ""
        for key in list(data):
            if key.startswith("images-") and key.endswith("-image"):
                del data[key]
        response = self.client.post(self.add_url, data)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Product.objects.filter(sku="EDITOR-001").exists())
        translations = next(x.formset for x in response.context["inline_admin_formsets"] if x.formset.prefix == "translations")
        self.assertIn("name", translations.forms[0].errors)
        images = next(x.formset for x in response.context["inline_admin_formsets"] if x.formset.prefix == "images")
        self.assertTrue(images.non_form_errors() or any(images.errors))

    def test_existing_label_edits_are_saved_and_blank_restores_default(self):
        data, forms = self.valid_data()
        data[forms["am"]["card_label"].html_name] = "Նոր քարտ"
        self.assertEqual(self.client.post(self.add_url, data).status_code, 302)
        product = Product.objects.get(sku="EDITOR-001")
        self.assertEqual(product.translations.get(language="am").copy["card_label"], "Նոր քարտ")
        url = reverse("admin:catalog_product_change", args=[product.pk])
        response, data = self.form_data(url)
        translations = next(x.formset for x in response.context["inline_admin_formsets"] if x.formset.prefix == "translations")
        am = next(f for f in translations.forms if f["language"].value() == "am")
        self.assertEqual(am["card_label"].value(), "Նոր քարտ")
        data[am["card_label"].html_name] = ""
        result = self.client.post(url, data)
        self.assertEqual(result.status_code, 302)
        product.is_published = True
        product.save()
        response = self.client.get("/api/catalog/products/EDITOR-001/", {"language": "am"})
        self.assertEqual(response.json()["copy"]["card_label"], DEFAULT_COPY["am"]["card_label"])
        self.assertEqual(product.images.count(), 1)

    def test_duplicate_sku_returns_field_error_and_does_not_create_product(self):
        Product.objects.create(sku="EDITOR-001", category=self.category, price=100)
        data, _ = self.valid_data()
        response = self.client.post(self.add_url, data)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(set(response.context["adminform"].form.errors), {"sku"})
        self.assertEqual(Product.objects.filter(sku="EDITOR-001").count(), 1)
