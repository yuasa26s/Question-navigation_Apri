import os

from celery import Celery

# Djangoのデフォルト設定モジュールを指定
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")

app = Celery("core")

# 文字列として設定を読むことで、ワーカーが子プロセスに
# 設定を渡す際のシリアライズ問題を回避
app.config_from_object("django.conf:settings", namespace="CELERY")

# 登録された全アプリから tasks.py を自動探索
app.autodiscover_tasks()
