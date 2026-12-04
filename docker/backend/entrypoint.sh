#!/bin/sh
set -eu

# Aguarda o PostgreSQL aceitar conexoes antes de aplicar migrations
if [ -n "${POSTGRES_HOST:-}" ]; then
    echo "Aguardando PostgreSQL em ${POSTGRES_HOST}:${POSTGRES_PORT:-5432}..."
    python - <<'PYEOF'
import os
import socket
import sys
import time

host = os.environ.get("POSTGRES_HOST", "db")
port = int(os.environ.get("POSTGRES_PORT", "5432"))

for attempt in range(1, 31):
    try:
        with socket.create_connection((host, port), timeout=2):
            sys.exit(0)
    except OSError:
        time.sleep(2)

print(f"Erro: PostgreSQL inacessivel em {host}:{port} apos 60s.", file=sys.stderr)
sys.exit(1)
PYEOF
fi

if [ "${RUN_MIGRATIONS_ON_STARTUP:-true}" = "true" ]; then
    echo "Executando migrations Alembic (alembic upgrade head)..."
    alembic upgrade head
fi

if [ "$#" -gt 0 ]; then
    exec "$@"
fi

exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers "${UVICORN_WORKERS:-1}"
