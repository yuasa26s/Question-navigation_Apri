#!/bin/sh
set -e

echo "Waiting for PostgreSQL to be ready..."

until pg_isready -h "${POSTGRES_HOST:-db}" -p "${POSTGRES_PORT:-5432}" -U "${POSTGRES_USER:-postgres}" -d "${POSTGRES_DB:-project_db}"; do
  sleep 1
done
echo "PostgreSQL is ready."

echo "Running migrations..."
python manage.py migrate --noinput

# --- シーディングデータの自動投入 ---
echo "Loading seed data..."

if [ -f "apps/core/fixtures/seed_data.json" ]; then
    python manage.py loaddata apps/core/fixtures/seed_data.json
    echo "Seed data loaded successfully."
else
    echo "No seed data found, skipping..."
fi

echo "Starting Django..."
# 本番や共有環境なら gunicorn ですが、開発なら runserver でOK
exec python manage.py runserver 0.0.0.0:8000