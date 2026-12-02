from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, NotFoundError
from app.domain.action_plan_step.models import ActionPlanStep, StepStatus
from app.domain.justification import models, schemas
from app.domain.justification.models import JustificationParentType
from app.domain.key_result.models import KeyResult
from app.domain.users.models import User


async def _validate_parent_is_delayed(
    db: AsyncSession,
    parent_type: JustificationParentType,
    parent_id: UUID,
) -> None:
    """Regra de negócio: só se justifica atraso de etapa/KR com status DELAYED.
    Substitui o comportamento antigo (que forçava DELAYED ao criar)."""
    if parent_type == JustificationParentType.STEP:
        parent = await db.get(ActionPlanStep, parent_id)
        if not parent:
            raise NotFoundError("Etapa não encontrada")
        if parent.status != StepStatus.DELAYED:
            raise ConflictError(
                "Só é possível justificar etapas com status 'Delayed'."
            )
    else:
        parent = await db.get(KeyResult, parent_id)
        if not parent:
            raise NotFoundError("Key Result não encontrado")
        if parent.status != StepStatus.DELAYED:
            raise ConflictError(
                "Só é possível justificar KRs com status 'Delayed'."
            )


async def create_justification(
    db: AsyncSession,
    payload: schemas.JustificationCreate,
    current_user: User,
) -> models.Justification:
    await _validate_parent_is_delayed(db, payload.parent_type, payload.parent_id)

    justification = models.Justification(
        parent_type=payload.parent_type,
        parent_id=payload.parent_id,
        registration_date=payload.registration_date,
        corrective_action=payload.corrective_action,
        responsible=payload.responsible,
        solution_forecast=payload.solution_forecast,
        under_arpe_governance=payload.under_arpe_governance,
        resolved=payload.resolved,
    )
    db.add(justification)
    await db.flush()
    await db.refresh(justification)
    return justification


async def update_justification(
    db: AsyncSession,
    justification_id: UUID,
    payload: schemas.JustificationUpdate,
    current_user: User,
) -> models.Justification:
    justification = await db.get(models.Justification, justification_id)
    if not justification:
        raise NotFoundError("Justificativa não encontrada")

    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(justification, field, value)

    await db.flush()
    await db.refresh(justification)
    return justification


async def delete_justification(
    db: AsyncSession,
    justification_id: UUID,
    current_user: User,
) -> None:
    justification = await db.get(models.Justification, justification_id)
    if not justification:
        raise NotFoundError("Justificativa não encontrada")

    await db.delete(justification)
    await db.flush()


async def list_for_parent(
    db: AsyncSession,
    parent_type: JustificationParentType,
    parent_id: UUID,
) -> list[models.Justification]:
    result = await db.execute(
        select(models.Justification)
        .where(
            models.Justification.parent_type == parent_type,
            models.Justification.parent_id == parent_id,
        )
        .order_by(models.Justification.created_at.desc())
    )
    return list(result.scalars().all())