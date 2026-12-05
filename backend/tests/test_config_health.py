"""
Testes TDD para configuracao fail-closed, CORS dinamico, /health/ready e run_ia_job.
"""

from datetime import time
from pathlib import Path
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from pydantic import ValidationError
import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.config import Settings
from app.db.session import Base, get_db
from app.main import app
from app.models import (
    Campus,
    Curso,
    Disciplina,
    Horario,
    PerfilUsuario,
    Sala,
    StatusSugestao,
    SugestaoRemanejamento,
    TipoSala,
    Turma,
    Turno,
    Usuario,
)


def test_settings_rejeita_secret_padrao_em_prod():
    with pytest.raises((ValidationError, ValueError)):
        Settings(
            ENVIRONMENT="prod",
            SECRET_KEY="super-secret-key-change-in-production-min-32-chars",
            POSTGRES_PASSWORD="StrongPassword123456!",
        )

    with pytest.raises((ValidationError, ValueError)):
        Settings(
            ENVIRONMENT="staging",
            SECRET_KEY="curta-demais",
            POSTGRES_PASSWORD="StrongPassword123456!",
        )


def test_settings_rejeita_postgres_password_padrao_em_staging():
    with pytest.raises((ValidationError, ValueError)):
        Settings(
            ENVIRONMENT="staging",
            SECRET_KEY="a" * 40,
            POSTGRES_PASSWORD="changeme_local_only",
        )

    with pytest.raises((ValidationError, ValueError)):
        Settings(
            ENVIRONMENT="prod",
            SECRET_KEY="a" * 40,
            POSTGRES_PASSWORD="short",
        )


def test_settings_aceita_config_valida_em_prod():
    cfg = Settings(
        ENVIRONMENT="prod",
        SECRET_KEY="chave-secreta-producao-muito-forte-com-mais-de-32-chars",
        POSTGRES_PASSWORD="StrongPassword123456!",
        CORS_ORIGINS="https://sigaas.example.com",
    )
    assert cfg.ENVIRONMENT == "prod"
    assert cfg.cors_origins_list == ["https://sigaas.example.com"]


def test_settings_parseia_cors_origins_csv():
    cfg = Settings(
        CORS_ORIGINS="http://localhost:4200, https://sigaas.example.com , "
    )
    assert cfg.cors_origins_list == [
        "http://localhost:4200",
        "https://sigaas.example.com",
    ]


def test_health_ready_retorna_200_quando_alembic_no_head(tmp_path):
    db_file = tmp_path / "ready_ok.db"
    backend_dir = Path(__file__).resolve().parent.parent
    alembic_cfg = Config(str(backend_dir / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    alembic_cfg.set_main_option("sqlalchemy.url", f"sqlite:///{db_file}")
    command.upgrade(alembic_cfg, "head")

    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    with Session(engine) as session:
        def override_get_db():
            yield session

        app.dependency_overrides[get_db] = override_get_db
        try:
            with TestClient(app) as client:
                resp = client.get("/health/ready")
                assert resp.status_code == 200
                data = resp.json()
                assert data["status"] == "ready"
                assert data["database"] == "connected"
                assert data["alembic_head"]
        finally:
            app.dependency_overrides.clear()


def test_health_ready_retorna_503_quando_db_indisponivel():
    class BrokenSession:
        def execute(self, *_args, **_kwargs):
            raise RuntimeError("database offline")

    def override_get_db():
        yield BrokenSession()

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            resp = client.get("/health/ready")
            assert resp.status_code == 503
            data = resp.json()
            assert data["status"] == "not_ready"
    finally:
        app.dependency_overrides.clear()


def test_health_ready_retorna_503_quando_alembic_desatualizado():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        def override_get_db():
            yield session

        app.dependency_overrides[get_db] = override_get_db
        try:
            with TestClient(app) as client:
                resp = client.get("/health/ready")
                assert resp.status_code == 503
                data = resp.json()
                assert data["status"] == "not_ready"
        finally:
            app.dependency_overrides.clear()


def test_run_ia_job_executa_por_campus_sem_alterar_horario():
    from scripts.run_ia_job import executar_job_ia

    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)

    with Session(engine) as session:
        campus = Campus(nome="Campus Teste", cidade="Recife", endereco="Rua A, 1", ativo=True)
        session.add(campus)
        session.flush()

        prof = Usuario(
            nome="Prof IA",
            email="prof.ia.job@sigaas.edu",
            senha_hash="hash",
            perfil=PerfilUsuario.PROFESSOR,
            campus_id=campus.id,
            ativo=True,
        )
        session.add(prof)
        session.flush()

        sala_grande = Sala(
            campus_id=campus.id,
            bloco="B",
            numero="101",
            tipo=TipoSala.REGULAR,
            capacidade=120,
            turnos_disponiveis=["matutino", "noturno"],
            ativo=True,
        )
        sala_menor = Sala(
            campus_id=campus.id,
            bloco="B",
            numero="102",
            tipo=TipoSala.REGULAR,
            capacidade=30,
            turnos_disponiveis=["matutino", "noturno"],
            ativo=True,
        )
        session.add_all([sala_grande, sala_menor])
        session.flush()

        curso = Curso(campus_id=campus.id, nome="CC", codigo="CC-JOB")
        session.add(curso)
        session.flush()

        disc = Disciplina(curso_id=curso.id, nome="IA", codigo="IA01", carga_horaria=60)
        session.add(disc)
        session.flush()

        turma = Turma(
            disciplina_id=disc.id,
            professor_id=prof.id,
            periodo_letivo="2026.2",
            num_matriculados=20,
            turno_preferido=Turno.NOTURNO,
        )
        session.add(turma)
        session.flush()

        horario = Horario(
            turma_id=turma.id,
            sala_id=sala_grande.id,
            campus_id=campus.id,
            dia_semana=4,
            hora_inicio=time(19, 0),
            hora_fim=time(22, 0),
        )
        session.add(horario)
        session.commit()

        resultado = executar_job_ia(session)
        assert resultado["campi_processados"] == 1
        assert resultado["sugestoes_geradas"] >= 1

        session.refresh(horario)
        assert horario.sala_id == sala_grande.id

        sugestoes = session.scalars(select(SugestaoRemanejamento)).all()
        assert len(sugestoes) >= 1
        assert all(s.status == StatusSugestao.PENDENTE for s in sugestoes)

        # Segunda execucao deve ser idempotente (nao duplica sugestao pendente)
        resultado_2 = executar_job_ia(session)
        assert resultado_2["sugestoes_geradas"] == 0


def test_motor_service_respeita_motor_alocacao_lib_path(monkeypatch, tmp_path):
    from app.services.motor_service import MotorAlocacaoService

    fake_lib = tmp_path / "motor_alocacao.so"
    fake_lib.write_text("", encoding="utf-8")
    monkeypatch.setenv("MOTOR_ALOCACAO_LIB_PATH", str(fake_lib))

    svc = MotorAlocacaoService()
    assert svc.lib_path == fake_lib

