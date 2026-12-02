from uuid import UUID

from fastapi import APIRouter, status

from app.dependencies import CurrentUser, DBSession
from app.domain.comment import schemas, services
from app.domain.comment.models import CommentParentType

router = APIRouter(tags=["ARPE - Comentários"])


# ─────────── Step comments (compatível com o frontend atual) ───────────

@router.get(
    "/api/v1/steps/{step_id}/comments",
    response_model=list[schemas.CommentRead],
)
async def list_step_comments(
    step_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    return await services.list_for_parent(
        db, CommentParentType.STEP, step_id
    )


@router.post(
    "/api/v1/steps/{step_id}/comments",
    response_model=schemas.CommentRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_step_comment(
    step_id: UUID,
    payload: schemas.CommentCreate,
    db: DBSession,
    current_user: CurrentUser,
):
    comment = await services.create_comment(
        db, CommentParentType.STEP, step_id, payload, current_user
    )
    await db.commit()
    return comment


@router.delete(
    "/api/v1/steps/{step_id}/comments/{comment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_step_comment(
    step_id: UUID,
    comment_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    # step_id no path é só compatibilidade; o delete é por comment_id
    await services.delete_comment(db, comment_id, current_user)
    await db.commit()


# ─────────── Key Result comments (novos) ───────────

@router.get(
    "/api/v1/key-results/{kr_id}/comments",
    response_model=list[schemas.CommentRead],
)
async def list_kr_comments(
    kr_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    return await services.list_for_parent(
        db, CommentParentType.KR, kr_id
    )


@router.post(
    "/api/v1/key-results/{kr_id}/comments",
    response_model=schemas.CommentRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_kr_comment(
    kr_id: UUID,
    payload: schemas.CommentCreate,
    db: DBSession,
    current_user: CurrentUser,
):
    comment = await services.create_comment(
        db, CommentParentType.KR, kr_id, payload, current_user
    )
    await db.commit()
    return comment



@router.delete(
    "/api/v1/comments/{comment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_comment(
    comment_id: UUID,
    db: DBSession,
    current_user: CurrentUser,
):
    await services.delete_comment(db, comment_id, current_user)
    await db.commit()