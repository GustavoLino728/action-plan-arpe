from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ForbiddenError, NotFoundError
from app.domain.action_plan_step.models import ActionPlanStep
from app.domain.comment import models, schemas
from app.domain.comment.models import CommentParentType
from app.domain.key_result.models import KeyResult
from app.domain.users.models import User


async def _validate_parent_exists(
    db: AsyncSession,
    parent_type: CommentParentType,
    parent_id: UUID,
) -> None:
    if parent_type == CommentParentType.STEP:
        parent = await db.get(ActionPlanStep, parent_id)
        if not parent:
            raise NotFoundError("Etapa não encontrada")
    else:
        parent = await db.get(KeyResult, parent_id)
        if not parent:
            raise NotFoundError("Key Result não encontrado")


async def create_comment(
    db: AsyncSession,
    parent_type: CommentParentType,
    parent_id: UUID,
    payload: schemas.CommentCreate,
    current_user: User,
) -> models.Comment:
    await _validate_parent_exists(db, parent_type, parent_id)

    comment = models.Comment(
        parent_type=parent_type,
        parent_id=parent_id,
        user_id=current_user.id,
        user_name=current_user.name,
        message=payload.message.strip(),
    )
    db.add(comment)
    await db.flush()
    await db.refresh(comment)
    return comment


async def list_for_parent(
    db: AsyncSession,
    parent_type: CommentParentType,
    parent_id: UUID,
) -> list[models.Comment]:
    result = await db.execute(
        select(models.Comment)
        .where(
            models.Comment.parent_type == parent_type,
            models.Comment.parent_id == parent_id,
        )
        .order_by(models.Comment.created_at.desc())
    )
    return list(result.scalars().all())


async def delete_comment(
    db: AsyncSession,
    comment_id: UUID,
    current_user: User,
) -> None:
    comment = await db.get(models.Comment, comment_id)
    if not comment:
        raise NotFoundError("Comentário não encontrado")

    if comment.user_id != current_user.id and current_user.role != "admin":
        raise ForbiddenError("Sem permissão para excluir este comentário")
    await db.delete(comment)
    await db.flush()