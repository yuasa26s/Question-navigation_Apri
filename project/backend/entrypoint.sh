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

if [ -f "apps/questions/management/commands/seed_data.py" ]; then
    echo "Custom seed command found. executing..."
    python manage.py seed_data
    echo "Seed data synchronized successfully."
else
    echo "No seed data found at apps/questions/management/commands/seed_data.py, skipping..."
fi

echo "Starting Django..."
# 本番や共有環境なら gunicorn ですが、開発なら runserver でOK
exec python manage.py runserver 0.0.0.0:8000