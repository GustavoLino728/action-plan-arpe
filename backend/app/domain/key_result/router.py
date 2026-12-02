from uuid import UUID

from fastapi import APIRouter, status

from app.dependencies import CurrentUser, DBSession
from app.domain.key_result import schemas, services

router = APIRouter(prefix="/api/v1/key-results", tags=["ARPE - Mapa Estratégico"])


@router.post("/", response_model=schemas.KeyResultRead, status_code=status.HTTP_201_CREATED)
async def create_key_result(
    payload: schemas.KeyResultCreate,
    db: DBSession,
    current_user: CurrentUser,
):
    kr = await services.create_key_result(db, payload, current_user)
    await db.commit()
    return kr


@router.patch("/{kr_id}", response_model=schemas.KeyResultRead)
async def update_key_result(
    kr_id: UUID,
    payload: schemas.KeyResultUpdate,
    db: DBSession,
    current_user: CurrentUser,
):
    kr = await services.update_key_result(db, kr_id, payload, current_user)
    await db.commit()
    return kr


@router.delete("/{kr_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_key_result(
    kr_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    await services.delete_key_result(db, kr_id, current_user)
    await db.commit()