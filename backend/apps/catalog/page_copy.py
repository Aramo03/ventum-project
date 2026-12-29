from django import forms

from .models import ProductTranslation

COPY_SPECS = (
    ("eyebrow", False),
    ("gallery_badge", False),
    ("gallery_note", False),
    ("gallery_caption", False),
    ("size_heading", False),
    ("size_guide_label", False),
    ("size_guide_title", False),
    ("size_guide_text", True),
    ("color_heading", False),
    ("color_name", False),
    ("add_to_cart", False),
    ("card_label", False),
    ("cash_label", False),
    ("wishlist_label", False),
    ("share_label", False),
    ("delivery_city", False),
    ("delivery_change", False),
    ("delivery_time", False),
    ("reassurance", False),
    ("about_title", False),
    ("philosophy", False),
    ("story_title", False),
    ("maker_title", False),
    ("maker_text", False),
    ("help_title", False),
    ("help_email", False),
)

COPY_NAMES = tuple(name for name, _area in COPY_SPECS)

DEFAULT_COPY = {
    "am": {
        "eyebrow": "Ամենօրյա հարմարավետություն",
        "gallery_badge": "Ամենօրյա հարմարավետություն",
        "gallery_note": "Փափություն, որ կարելի է գրեթե զգալ։",
        "gallery_caption": "Պատրաստված փոքր պահերի համար։",
        "size_heading": "Չափսեր",
        "size_guide_label": "Չափերի ուղեցույց",
        "size_guide_title": "Չափերի ուղեցույց",
        "size_guide_text": "70 × 70 սմ՝ օրորոցի համար։ 100 × 100 սմ՝ գրկելու և զբոսանքի համար։ 128 × 128 սմ՝ ավելի լայն ծածկելու համար։",
        "color_heading": "Գույն",
        "color_name": "Sage (Բաց կանաչ)",
        "add_to_cart": "Ավելացնել զամբյուղ",
        "card_label": "Քարտ",
        "cash_label": "Կանխիկ",
        "wishlist_label": "Ավելացնել հավանածների ցանկին",
        "share_label": "Կիսվել",
        "delivery_city": "Առաքում Երևան",
        "delivery_change": "Փոխել",
        "delivery_time": "Տեղական առաքում · 2–3 աշխատանքային օր",
        "reassurance": "Փաթեթավորված հոգածությամբ՝ ձեր փոքրիկի համար։",
        "about_title": "Ապրանքի նկարագրություն",
        "philosophy": "Բնական նրբություն՝ ամեն օրվա համար։",
        "story_title": "Հանգիստ տուն՝ բնական գործվածքով։",
        "maker_title": "Հոգածություն ամեն թելում։",
        "maker_text": "Ստեղծված հոգածությամբ՝ Ventum textile-ի կողմից։",
        "help_title": "Օգնության կարիք ունե՞ք։",
        "help_email": "hello@ventumbaby.com",
    },
    "en": {
        "eyebrow": "Everyday comfort",
        "gallery_badge": "Everyday comfort",
        "gallery_note": "Softness you can almost feel.",
        "gallery_caption": "Made for small moments.",
        "size_heading": "Sizes",
        "size_guide_label": "Size guide",
        "size_guide_title": "Size guide",
        "size_guide_text": "70 × 70 cm for the crib. 100 × 100 cm for cuddles and walks. 128 × 128 cm for a wider cover.",
        "color_heading": "Color",
        "color_name": "Sage (soft green)",
        "add_to_cart": "Add to cart",
        "card_label": "Card",
        "cash_label": "Cash",
        "wishlist_label": "Save to wishlist",
        "share_label": "Share",
        "delivery_city": "Delivery in Yerevan",
        "delivery_change": "Change",
        "delivery_time": "Local delivery · 2–3 business days",
        "reassurance": "Packed with care for your little one.",
        "about_title": "Product description",
        "philosophy": "Natural softness for every day.",
        "story_title": "A calm home in natural cloth.",
        "maker_title": "Care in every thread.",
        "maker_text": "Made with care by Ventum textile.",
        "help_title": "Need help?",
        "help_email": "hello@ventumbaby.com",
    },
    "ru": {
        "eyebrow": "Повседневный уют",
        "gallery_badge": "Повседневный уют",
        "gallery_note": "Мягкость, которую почти можно почувствовать.",
        "gallery_caption": "Сделано для маленьких моментов.",
        "size_heading": "Размеры",
        "size_guide_label": "Гид по размерам",
        "size_guide_title": "Гид по размерам",
        "size_guide_text": "70 × 70 см — для кроватки. 100 × 100 см — чтобы укрыть и взять на прогулку. 128 × 128 см — чтобы накрыть шире.",
        "color_heading": "Цвет",
        "color_name": "Sage (светло-зелёный)",
        "add_to_cart": "В корзину",
        "card_label": "Карта",
        "cash_label": "Наличные",
        "wishlist_label": "В список желаний",
        "share_label": "Поделиться",
        "delivery_city": "Доставка по Еревану",
        "delivery_change": "Изменить",
        "delivery_time": "Местная доставка · 2–3 рабочих дня",
        "reassurance": "Упаковано с заботой для вашего малыша.",
        "about_title": "Описание товара",
        "philosophy": "Природная мягкость на каждый день.",
        "story_title": "Спокойный дом из натуральной ткани.",
        "maker_title": "Забота в каждой нити.",
        "maker_text": "Сделано с заботой Ventum textile.",
        "help_title": "Нужна помощь?",
        "help_email": "hello@ventumbaby.com",
    },
}

# Only reusable interface copy is prefilled; never invent a product's colour or dimensions.
def default_copy(language):
    return {
        key: value for key, value in DEFAULT_COPY.get(language, {}).items()
        if key not in {"color_name", "size_guide_text"}
    }


PANEL_SEED = (
    {
        "order": 0,
        "title_am": "Նյութ և հյուսվածք",
        "title_en": "Material and weave",
        "title_ru": "Материал и плетение",
        "highlight_am": "100% բամբակյա մուսլին",
        "highlight_en": "100% cotton muslin",
        "highlight_ru": "100% хлопковый муслин",
        "body_am": "Բնականորեն փափուկ և օդաթափանց՝ թեթև հյուսվածքով։\nԱմենօրյա հարմարավետություն՝ մեկ ծածկոցում։",
        "body_en": "Naturally soft and breathable, with a light weave.\nEveryday comfort in one blanket.",
        "body_ru": "Естественно мягкий и дышащий, с лёгким плетением.\nПовседневный уют в одном покрывале.",
    },
    {
        "order": 1,
        "title_am": "Խնամքի ցուցումներ",
        "title_en": "Care",
        "title_ru": "Уход",
        "highlight_am": "100% բամբակյա մուսլին, լվացվելիս՝ 30°C ջերմաստիճանում:",
        "highlight_en": "100% cotton muslin, wash at 30°C.",
        "highlight_ru": "100% хлопковый муслин, стирка при 30°C.",
        "body_am": "Լվացեք նուրբ ռեժիմով՝ նման գույների հետ։\nՕգտագործեք մեղմ լվացող միջոց։\nՄի՛ օգտագործեք սպիտակեցնող միջոց։\nՉորացրեք բնական եղանակով։",
        "body_en": "Wash on a gentle cycle with similar colors.\nUse a mild detergent.\nDo not use bleach.\nDry naturally.",
        "body_ru": "Стирайте в деликатном режиме с похожими цветами.\nИспользуйте мягкое средство.\nНе используйте отбеливатель.\nСушите естественным способом.",
    },
)


def empty_copy():
    return {name: "" for name in COPY_NAMES}


def _form_namespace():
    namespace = {
        "__module__": __name__,
        "Meta": type(
            "Meta",
            (),
            {
                "model": ProductTranslation,
                "fields": ("language", "name", "description", *COPY_NAMES),
            },
        ),
    }
    for name, area in COPY_SPECS:
        widget = forms.Textarea(attrs={"rows": 4}) if area else forms.TextInput()
        namespace[name] = forms.CharField(required=False, label=name, widget=widget)

    def __init__(self, *args, **kwargs):
        forms.ModelForm.__init__(self, *args, **kwargs)
        stored = self.instance.copy if isinstance(getattr(self.instance, "copy", None), dict) else {}
        language = self.initial.get("language") or getattr(self.instance, "language", "")
        defaults = default_copy(language)
        if language:
            self.fields["language"].disabled = True
        self.fields["name"].required = language == "am"
        for field_name in COPY_NAMES:
            if field_name not in self.fields:
                continue
            self.fields[field_name].initial = stored.get(field_name) or defaults.get(field_name, "")

    def clean(self):
        cleaned = forms.ModelForm.clean(self)
        if cleaned.get("language") == "am" and "name" not in self.errors:
            if not str(cleaned.get("name") or "").strip():
                self.add_error("name", "Լրացրեք ապրանքի անունը։")
        return cleaned

    def save(self, commit=True):
        obj = forms.ModelForm.save(self, commit=False)
        stored = {
            name: str(self.cleaned_data.get(name) or "").strip()
            for name in COPY_NAMES
        }
        obj.copy = stored
        if commit:
            obj.save()
        return obj

    namespace["__init__"] = __init__
    namespace["clean"] = clean
    namespace["save"] = save
    return namespace


ProductTranslationForm = type(
    "ProductTranslationForm",
    (forms.ModelForm,),
    _form_namespace(),
)
