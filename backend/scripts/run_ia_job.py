#!/usr/bin/env python3
"""
Script CLI/cron para execucao do job preditivo de absenteismo e sugestoes de remanejamento.
Respeita estritamente a regra Human-in-the-Loop (nunca altera Horario.sala_id).
"""

import logging
import sys
from pathlib import Path
from sqlalchemy import select
from sqlalchemy.orm import Session

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.db.session import SessionLocal  # noqa: E402
from app.models import Campus  # noqa: E402
from app.services.ia_service import gerar_sugestoes_remanejamento  # noqa: E402

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("sigaas.ia_job")


def executar_job_ia(db: Session) -> dict[str, int]:
    """Percorre todos os campi ativos e gera sugestoes pendentes de remanejamento."""
    campi = db.scalars(select(Campus).where(Campus.ativo.is_(True))).all()
    total_sugestoes = 0

    for campus in campi:
        sugestoes = gerar_sugestoes_remanejamento(db, campus_id=campus.id)
        total_sugestoes += len(sugestoes)

    return {
        "campi_processados": len(campi),
        "sugestoes_geradas": total_sugestoes,
    }


def main() -> int:
    db = SessionLocal()
    try:
        resultado = executar_job_ia(db)
        logger.info(
            "Job IA concluido: %d campi processados, %d sugestoes pendentes geradas.",
            resultado["campi_processados"],
            resultado["sugestoes_geradas"],
        )
        return 0
    except Exception as exc:
        db.rollback()
        logger.exception("Falha na execucao do job IA: %s", exc)
        return 1
    finally:
        db.close()


if __name__ == "__main__":
    sys.exit(main())
