"""
Configuracao de ambiente de execucao do Alembic para o SIGAAS.
"""

import logging
import sys
from pathlib import Path
from logging.config import fileConfig
from sqlalchemy import pool, create_engine, text
from alembic import context

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.config import settings  # noqa: E402
from app.db.session import Base  # noqa: E402
import app.models  # noqa: F401, E402

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def get_url() -> str:
    url = config.get_main_option("sqlalchemy.url")
    u = url if url else settings.DATABASE_URL
    if u.startswith("postgresql://"):
        u = u.replace("postgresql://", "postgresql+psycopg2://", 1)
    return u


def run_migrations_offline() -> None:
    url = get_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    url = get_url()
    connectable = create_engine(url, poolclass=pool.NullPool)

    with connectable.connect() as connection:
        is_postgres = connection.dialect.name == "postgresql"
        if is_postgres:
            connection.execute(text("SELECT pg_advisory_lock(734201)"))
            connection.execute(
                text(
                    "CREATE TABLE IF NOT EXISTS alembic_version ("
                    "version_num VARCHAR(64) NOT NULL, "
                    "CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num))"
                )
            )
            connection.execute(
                text("ALTER TABLE alembic_version ALTER COLUMN version_num TYPE VARCHAR(64)")
            )
            connection.commit()
        try:
            context.configure(
                connection=connection,
                target_metadata=target_metadata,
                render_as_batch=(connection.dialect.name == "sqlite"),
            )
            with context.begin_transaction():
                context.run_migrations()
        finally:
            if is_postgres:
                try:
                    connection.rollback()
                    connection.execute(text("SELECT pg_advisory_unlock(734201)"))
                    connection.commit()
                except Exception as exc:
                    logging.getLogger("alembic.env").warning(
                        "Nao foi possivel liberar pg_advisory_unlock: %s", exc
                    )


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
