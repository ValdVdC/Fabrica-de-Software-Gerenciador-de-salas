#!/bin/sh
set -eu

# Exporta apenas variaveis necessarias para execucao isolada no daemon cron
env | grep -E '^(POSTGRES_|DATABASE_URL=|PYTHONPATH=|ENVIRONMENT=|SECRET_KEY=|TZ=)' > /app/.cron.env || true
chmod 600 /app/.cron.env

crontab /etc/cron.d/sigaas-cron
chmod 0644 /etc/cron.d/sigaas-cron
touch /var/log/cron.log

echo "SIGAAS Cron Daemon iniciado com sucesso."
exec cron -f
