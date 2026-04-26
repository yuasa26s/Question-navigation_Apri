import os
from datetime import timedelta
from pathlib import Path

import environ

env = environ.Env()

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "change-me")
DEBUG = bool(int(os.getenv("DJANGO_DEBUG", 1)))
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "backend"]

# 独自のフラグを定義
DEBUG_ALLOW_ANY = env.bool("DEBUG_ALLOW_ANY", default=False)

# Application definition
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.sites",
    # swagger
    "drf_yasg",
    # Allauth
    "allauth",
    "allauth.account",
    "allauth.socialaccount",
    # API / DRF
    "rest_framework",
    # CORS
    "corsheaders",
    # MODEL
    "apps.organizations",
    "apps.users",
    "apps.rag",
    "apps.questions",
    "pgvector",
    "apps.dashboard",
    "apps.payments",
]

SITE_ID = 1

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]

ROOT_URLCONF = "core.urls"

# 管理画面（admin）表示用

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# Database
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("POSTGRES_DB"),
        "USER": os.getenv("POSTGRES_USER"),
        "PASSWORD": os.getenv("POSTGRES_PASSWORD"),
        "HOST": "db",
        "PORT": 5432,
    }
}


# Cache (Redis)
CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": f"redis://{os.getenv('REDIS_HOST', 'redis')}:{os.getenv('REDIS_PORT', 6379)}/1",
        "OPTIONS": {
            "CLIENT_CLASS": "django_redis.client.DefaultClient",
        },
    }
}

# Static & Media
STATIC_URL = "/static/"
MEDIA_URL = "/media/"

# Auth
AUTHENTICATION_BACKENDS = (
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
)

# 開発環境用の設定（Next.jsの3000番を許可）
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

SWAGGER_USE_COMPAT_RENDERERS = False

# BigAutoField (bigint)
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Stripe settings
STRIPE_PUBLISHABLE_KEY = os.getenv("STRIPE_PUBLISHABLE_KEY")
STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY")
STRIPE_WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET")

# OpenAI settings
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# 決済：apps.payments
STRIPE_SUCCESS_URL = os.getenv("STRIPE_SUCCESS_URL", "http://localhost:3000/payments/success")
STRIPE_CANCEL_URL = os.getenv("STRIPE_CANCEL_URL", "http://localhost:3000/payments/cancel")

# Django Rest Frameworkの設定
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ("apps.users.authentication.CustomJWTAuthentication",),
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
}

# Simple JWTの詳細設定
access_token_hours = int(os.getenv("ACCESS_TOKEN_LIFETIME_HOURS", 10))
refresh_token_hours = int(os.getenv("REFRESH_TOKEN_LIFETIME_HOURS", 48))
cookie_secure = os.getenv("AUTH_COOKIE_SECURE", "False") == "True"

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(hours=access_token_hours),
    "REFRESH_TOKEN_LIFETIME": timedelta(hours=refresh_token_hours),
    "ROTATE_REFRESH_TOKENS": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "AUTH_COOKIE": "access_token",
    "AUTH_COOKIE_HTTPONLY": True,
    "AUTH_COOKIE_SECURE": cookie_secure,
    "AUTH_COOKIE_SAMESITE": "Lax",
}

# Next.jsからのPOST/PUT/DELETEを許可するために必須
CSRF_TRUSTED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# 決済：商品の価格ID
STRIPE_PRICE_ID_TRIAL = os.getenv("STRIPE_PRICE_ID_TRIAL")
STRIPE_PRICE_ID_BASIC = os.getenv("STRIPE_PRICE_ID_BASIC")
STRIPE_PRICE_ID_PREMIUM = os.getenv("STRIPE_PRICE_ID_PREMIUM")

# Celery Settings
CELERY_BROKER_URL = os.environ.get("CELERY_BROKER_URL", "redis://redis:6379/0")
CELERY_RESULT_BACKEND = os.environ.get("CELERY_RESULT_BACKEND", "redis://redis:6379/0")
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
# Cookieのやり取りを許可
CORS_ALLOW_CREDENTIALS = True

# Djangoが勝手にスラッシュを補完してリダイレクト停止
APPEND_SLASH = False

# ダッシュボード表示用単価
STRIPE_COST_TRIAL = int(os.getenv("STRIPE_COST_TRIAL", 0))
STRIPE_COST_BASIC = int(os.getenv("STRIPE_COST_BASIC", 1000))
STRIPE_COST_PREMIUM = int(os.getenv("STRIPE_COST_PREMIUM", 3000))
