from datetime import date, datetime
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError
from app.domain.audit_logs import services as audit_service
from app.domain.key_result import models, schemas
from app.domain.strategic_initiative.models import StrategicInitiative
from app.domain.users.models import User


def _serialize(v: Any) -> Any:
    if isinstance(v, (date, datetime)):
        return v.isoformat()
    if hasattr(v, "value"):
        return v.value
    return v


async def create_key_result(
    db: AsyncSession,
    payload: schemas.KeyResultCreate,
    current_user: User,
) -> models.KeyResult:
    initiative = await db.get(StrategicInitiative, payload.initiative_id)
    if not initiative:
        raise NotFoundError("Strategic Initiative not found")

    kr = models.KeyResult(**payload.model_dump())
    db.add(kr)
    await db.flush()

    await audit_service.record(
        db,
        entity_type="key_result",
        entity_id=kr.id,
        action="created",
        current_user=current_user,
        message=f"KR '{kr.name}' criado",
    )

    await db.refresh(kr)
    return kr


async def update_key_result(
    db: AsyncSession,
    kr_id: UUID,
    payload: schemas.KeyResultUpdate,
    current_user: User,
) -> models.KeyResult:
    kr = await db.get(models.KeyResult, kr_id)
    if not kr:
        raise NotFoundError("Key Result não encontrado")

    data = payload.model_dump(exclude_unset=True)
    changes: dict[str, dict[str, Any]] = {}
    for field, new_value in data.items():
        old_value = getattr(kr, field)
        if old_value != new_value:
            changes[field] = {
                "old": _serialize(old_value),
                "new": _serialize(new_value),
            }

    if not changes:
        return kr

    status_changed = "status" in changes

    for field, new_value in data.items():
        setattr(kr, field, new_value)

    await db.flush()
    await audit_service.record(
        db,
        entity_type="key_result",
        entity_id=kr.id,
        action="status_changed" if status_changed else "updated",
        current_user=current_user,
        changes=changes,
    )

    await db.refresh(kr)
    return kr


async def delete_key_result(
    db: AsyncSession,
    kr_id: UUID,
    current_user: User,
) -> None:
    kr = await db.get(models.KeyResult, kr_id)
    if not kr:
        raise NotFoundError("Key Result não encontrado")

    await audit_service.record(
        db,
        entity_type="key_result",
        entity_id=kr.id,
        action="deleted",
        current_user=current_user,
        message=f"KR '{kr.name}' excluído",
    )

    await db.delete(kr)
    await db.flush()