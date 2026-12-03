"""
Modulo de configuracao do SIGAAS Backend via Pydantic Settings.
"""

from typing import Literal
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEFAULT_SECRET_KEY = "super-secret-key-change-in-production-min-32-chars"  # nosec B105
_INSECURE_DB_PASSWORDS = frozenset({"changeme_local_only", "changeme_homolog_only"})


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    PROJECT_NAME: str = "SIGAAS API"
    VERSION: str = "1.0.0-rc.1"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: Literal["local", "staging", "prod"] = "local"
    CORS_ORIGINS: str = "http://localhost:4200,http://localhost:8000"

    # Banco de Dados
    POSTGRES_HOST: str = "localhost"
    POSTGRES_PORT: int = 5432
    POSTGRES_DB: str = "gestao_salas"
    POSTGRES_USER: str = "gestao_salas"
    POSTGRES_PASSWORD: str = "changeme_local_only"  # nosec B105
    DATABASE_URL: str = "postgresql+psycopg2://gestao_salas:changeme_local_only@localhost:5432/gestao_salas"

    # JWT
    SECRET_KEY: str = _DEFAULT_SECRET_KEY
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @model_validator(mode="after")
    def validar_segredos_ambiente(self) -> "Settings":
        if self.ENVIRONMENT in ("staging", "prod"):
            if self.SECRET_KEY == _DEFAULT_SECRET_KEY or len(self.SECRET_KEY.strip()) < 32:
                raise ValueError(
                    "SECRET_KEY deve ser alterada e possuir ao menos 32 caracteres em staging/prod."
                )
            if (
                self.POSTGRES_PASSWORD in _INSECURE_DB_PASSWORDS
                or len(self.POSTGRES_PASSWORD.strip()) < 16
            ):
                raise ValueError(
                    "POSTGRES_PASSWORD nao pode usar valor padrao e deve ter ao menos 16 caracteres em staging/prod."
                )
            if "*" in self.cors_origins_list:
                raise ValueError("CORS_ORIGINS nao pode conter '*' quando allow_credentials=True.")
        return self


settings = Settings()
