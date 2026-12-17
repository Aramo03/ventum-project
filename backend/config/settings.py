from datetime import timedelta
from pathlib import Path

import environ
from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent

env = environ.Env(
    DEBUG=(bool, True),
    SECRET_KEY=(str, "dev-only-change-me"),
    ALLOWED_HOSTS=(list, ["localhost", "127.0.0.1"]),
)
env_file = BASE_DIR / ".env"
if env_file.exists():
    environ.Env.read_env(env_file)

SECRET_KEY = env("SECRET_KEY")
DEBUG = env("DEBUG")
ALLOWED_HOSTS = env.list("ALLOWED_HOSTS", default=["localhost", "127.0.0.1"])  # type: ignore[arg-type]

_PLACEHOLDER_SECRETS = {
    "",
    "dev-only-change-me",
    "change-me",
    "change-me-in-production",
    "change_me",
    "replace-with-a-long-random-secret-at-least-32-chars",
}
if not DEBUG:
    if SECRET_KEY in _PLACEHOLDER_SECRETS or len(SECRET_KEY) < 32:
        raise ImproperlyConfigured(
            "Set a real SECRET_KEY (at least 32 characters) in the environment "
            "before running with DEBUG=False. See .env.example."
        )
    if not ALLOWED_HOSTS or "*" in ALLOWED_HOSTS:
        raise ImproperlyConfigured(
            "Set ALLOWED_HOSTS to your domain(s) before running with "
            "DEBUG=False. See .env.example."
        )

INSTALLED_APPS = [
    "unfold",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "rest_framework_simplejwt",
    "drf_spectacular",
    "apps.core",
    "apps.accounts",
    "apps.catalog",
    "apps.leads",
    "apps.content",
    "apps.cart",
    "apps.orders",
]

AUTH_USER_MODEL = "accounts.User"

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "apps.accounts.middleware.AdminArmenianLanguage",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    }
]

# Default SQLite for local dev and CI. Switch to PostgreSQL at project end — docs/postgresql.md
db_engine = env.str("DB_ENGINE", default="django.db.backends.sqlite3")
db_name = env.str("DB_NAME", default="ventum.sqlite3")
assert db_engine is not None
if db_engine.endswith("sqlite3"):
    DATABASES = {
        "default": {
            "ENGINE": db_engine,
            "NAME": BASE_DIR / db_name,
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": db_engine,
            "NAME": db_name,
            "USER": env.str("DB_USER", default="postgres"),
            "PASSWORD": env.str("DB_PASSWORD", default=""),
            "HOST": env.str("DB_HOST", default="localhost"),
            "PORT": env.str("DB_PORT", default="5432"),
        }
    }
    if not DEBUG and DATABASES["default"]["PASSWORD"] in {
        "",
        "change_me",
        "change-me",
        "replace-with-a-strong-database-password",
    }:
        raise ImproperlyConfigured(
            "Set a real DB_PASSWORD in the environment before running with "
            "DEBUG=False. See .env.example."
        )

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
LANGUAGES = [
    ("hy", "Հայերեն"),
    ("en", "English"),
]
LOCALE_PATHS = [BASE_DIR / "locale"]
TIME_ZONE = "Asia/Yerevan"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STATICFILES_DIRS = [BASE_DIR / "static"]
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
    },
}
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Unfold's login form does not send ``next``. Without this, Django sends a
# successful admin login to the missing ``/accounts/profile/`` page.
LOGIN_REDIRECT_URL = "/api/admin/"

_DEFAULT_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:5173",
]
CORS_ALLOWED_ORIGINS = env.list("CORS_ALLOWED_ORIGINS", default=_DEFAULT_ORIGINS)
CSRF_TRUSTED_ORIGINS = env.list("CSRF_TRUSTED_ORIGINS", default=_DEFAULT_ORIGINS)

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.AllowAny",
    ),
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 12,
    "DEFAULT_THROTTLE_RATES": {
        "register": "5/hour",
        "google_login": "10/hour",
        "password_change": "10/hour",
    },
}

GOOGLE_CLIENT_ID = env.str("GOOGLE_CLIENT_ID", default="")

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=4),
}

SPECTACULAR_SETTINGS = {
    "TITLE": "Ventum API",
    "DESCRIPTION": (
        "Ventum storefront catalog, homepage content blocks, lead submissions, "
        "and email-based authentication. "
        "The purchase contract adds the cart, checkout, the Idram callback, and the order."
    ),
    "VERSION": "0.1.0",
    "POSTPROCESSING_HOOKS": [
        "drf_spectacular.hooks.postprocess_schema_enums",
        "apps.orders.schema.include_idram_callback",
    ],
}

EMAIL_BACKEND = env.str(
    "EMAIL_BACKEND",
    default="django.core.mail.backends.console.EmailBackend",
)
EMAIL_HOST = env.str("EMAIL_HOST", default="smtp.example.com")
EMAIL_PORT = env.int("EMAIL_PORT", default=587)
EMAIL_USE_TLS = env.bool("EMAIL_USE_TLS", default=True)
EMAIL_HOST_USER = env.str("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = env.str("EMAIL_HOST_PASSWORD", default="")
DEFAULT_FROM_EMAIL = env.str("DEFAULT_FROM_EMAIL", default="Ventum <noreply@example.com>")

IDRAM_REC_ACCOUNT = env.str("IDRAM_REC_ACCOUNT", default="")
IDRAM_SECRET_KEY = env.str("IDRAM_SECRET_KEY", default="")
IDRAM_PAYMENT_URL = env.str(
    "IDRAM_PAYMENT_URL",
    default="https://web.idram.am/payment.aspx",
)
IDRAM_LANGUAGE = env.str("IDRAM_LANGUAGE", default="RU")
ORDER_NOTIFY_EMAIL = env.str("ORDER_NOTIFY_EMAIL", default="")
FRONTEND_URL = env.str("FRONTEND_URL", default="http://127.0.0.1:3000")

UNFOLD = {
    "SITE_TITLE": "Ventum",
    "SITE_HEADER": "Ventum",
    "SITE_SUBHEADER": "Խանութի կառավարում",
    "SITE_SYMBOL": "storefront",
    "SITE_URL": FRONTEND_URL,
    "SHOW_BACK_BUTTON": True,
    "SHOW_HISTORY": True,
    "THEME": "dark",
    "BORDER_RADIUS": "18px",
    "ENVIRONMENT": ["Ստուդիա", "success"],
    "DASHBOARD_CALLBACK": "apps.accounts.cms.dashboard_callback",
    "COLORS": {
        "base": {
            "50": "232 240 232",
            "100": "196 214 196",
            "200": "78 98 84",
            "300": "64 84 70",
            "400": "148 168 150",
            "500": "120 140 122",
            "600": "72 96 78",
            "700": "32 48 38",
            "800": "20 32 26",
            "900": "12 20 16",
            "950": "7 12 10",
        },
        "primary": {
            "50": "244 252 232",
            "100": "226 246 196",
            "200": "196 232 140",
            "300": "164 214 86",
            "400": "140 200 58",
            "500": "118 184 42",
            "600": "92 158 28",
            "700": "70 122 24",
            "800": "52 92 22",
            "900": "36 64 18",
            "950": "18 34 8",
        },
    },
    "SIDEBAR": {
        "show_search": True,
        "show_all_applications": False,
        "navigation": "apps.accounts.cms.navigation",
    },
    "STYLES": ["apps.accounts.cms.studio_stylesheet"],
    "TABS": [
        {
            "models": ["catalog.product", "catalog.category"],
            "items": [
                {"title": "Ապրանքներ", "link": "/api/admin/catalog/product/"},
                {"title": "Կատեգորիաներ", "link": "/api/admin/catalog/category/"},
            ],
        },
        {
            "models": ["orders.order", "cart.cart"],
            "items": [
                {"title": "Պատվերներ", "link": "/api/admin/orders/order/"},
                {"title": "Բաց զամբյուղներ", "link": "/api/admin/cart/cart/"},
            ],
        },
        {
            "models": ["leads.newslettersubscriber", "leads.wholesaleinquiry"],
            "items": [
                {"title": "Լրատու", "link": "/api/admin/leads/newslettersubscriber/"},
                {"title": "Մեծածախ", "link": "/api/admin/leads/wholesaleinquiry/"},
            ],
        },
        {
            "models": ["accounts.user", "auth.group"],
            "items": [
                {"title": "Օգտատերեր", "link": "/api/admin/accounts/user/"},
                {"title": "Խմբեր", "link": "/api/admin/auth/group/"},
            ],
        },
    ],
}
