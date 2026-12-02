from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.domain.comment.models import CommentParentType


class CommentCreate(BaseModel):
    """O body só tem `message` — parent_type/parent_id vêm da URL."""
    message: str = Field(..., min_length=1, max_length=2000)


class CommentRead(BaseModel):
    id: UUID
    parent_type: CommentParentType
    parent_id: UUID
    user_id: UUID | None = None
    user_name: str | None = None
    message: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)