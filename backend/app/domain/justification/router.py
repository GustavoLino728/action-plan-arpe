from uuid import UUID

from fastapi import APIRouter, status
from pydantic import BaseModel

from app.dependencies import CurrentUser, DBSession
from app.domain.justification import schemas, services
from app.domain.justification.models import JustificationParentType

router = APIRouter(tags=["ARPE - Justificativas"])


# ─────────── Novas URLs (preferidas) ───────────

@router.get(
    "/api/v1/steps/{step_id}/justifications",
    response_model=list[schemas.JustificationRead],
)
async def list_step_justifications(
    step_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    return await services.list_for_parent(
        db, JustificationParentType.STEP, step_id
    )


@router.post(
    "/api/v1/steps/{step_id}/justifications",
    response_model=schemas.JustificationRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_step_justification(
    step_id: UUID,
    payload: schemas.JustificationUpdate,
    db: DBSession,
    current_user: CurrentUser,
):
    create_payload = schemas.JustificationCreate(
        **payload.model_dump(exclude_unset=False),
        parent_type=JustificationParentType.STEP,
        parent_id=step_id,
    )
    justification = await services.create_justification(
        db, create_payload, current_user
    )
    await db.commit()
    return justification


@router.get(
    "/api/v1/key-results/{kr_id}/justifications",
    response_model=list[schemas.JustificationRead],
)
async def list_kr_justifications(
    kr_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    return await services.list_for_parent(
        db, JustificationParentType.KR, kr_id
    )


@router.post(
    "/api/v1/key-results/{kr_id}/justifications",
    response_model=schemas.JustificationRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_kr_justification(
    kr_id: UUID,
    payload: schemas.JustificationUpdate,
    db: DBSession,
    current_user: CurrentUser,
):
    create_payload = schemas.JustificationCreate(
        **payload.model_dump(exclude_unset=False),
        parent_type=JustificationParentType.KR,
        parent_id=kr_id,
    )
    justification = await services.create_justification(
        db, create_payload, current_user
    )
    await db.commit()
    return justification


# ─────────── Endpoints genéricos (preferidos para update/delete) ───────────

@router.patch(
    "/api/v1/justifications/{justification_id}",
    response_model=schemas.JustificationRead,
)
async def update_justification(
    justification_id: UUID,
    payload: schemas.JustificationUpdate,
    db: DBSession,
    current_user: CurrentUser,
):
    justification = await services.update_justification(
        db, justification_id, payload, current_user
    )
    await db.commit()
    return justification


@router.delete(
    "/api/v1/justifications/{justification_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_justification(
    justification_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    await services.delete_justification(db, justification_id, current_user)
    await db.commit()


# ─────────── Compatibilidade com o frontend atual (msg 4 migra) ───────────
# Esses endpoints serão removidos em msg 5 depois do frontend migrado.

class _LegacyCreate(BaseModel):
    step_id: UUID
    registration_date: str
    corrective_action: str
    responsible: str
    solution_forecast: str
    under_arpe_governance: bool
    resolved: bool = False


@router.get(
    "/api/v1/delay-justifications/by-step/{step_id}",
    response_model=list[schemas.JustificationRead],
)
async def list_legacy_by_step(
    step_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    return await services.list_for_parent(
        db, JustificationParentType.STEP, step_id
    )


@router.post(
    "/api/v1/delay-justifications/",
    response_model=schemas.JustificationRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_legacy_justification(
    payload: _LegacyCreate,
    db: DBSession,
    current_user: CurrentUser,
):
    from datetime import date as _date

    def _parse(s: str) -> _date:
        return _date.fromisoformat(s)

    create_payload = schemas.JustificationCreate(
        parent_type=JustificationParentType.STEP,
        parent_id=payload.step_id,
        registration_date=_parse(payload.registration_date),
        corrective_action=payload.corrective_action,
        responsible=payload.responsible,
        solution_forecast=_parse(payload.solution_forecast),
        under_arpe_governance=payload.under_arpe_governance,
        resolved=payload.resolved,
    )
    justification = await services.create_justification(
        db, create_payload, current_user
    )
    await db.commit()
    return justification


@router.patch(
    "/api/v1/delay-justifications/{justification_id}",
    response_model=schemas.JustificationRead,
)
async def update_legacy_justification(
    justification_id: UUID,
    payload: schemas.JustificationUpdate,
    db: DBSession,
    current_user: CurrentUser,
):
    justification = await services.update_justification(
        db, justification_id, payload, current_user
    )
    await db.commit()
    return justification


@router.delete(
    "/api/v1/delay-justifications/{justification_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_legacy_justification(
    justification_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    await services.delete_justification(db, justification_id, current_user)
    await db.commit()