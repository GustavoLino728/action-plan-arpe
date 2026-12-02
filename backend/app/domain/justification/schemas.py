from datetime import date
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.domain.justification.models import JustificationParentType


class JustificationBase(BaseModel):
    registration_date: date
    corrective_action: str
    responsible: str
    solution_forecast: date
    under_arpe_governance: bool
    resolved: bool = False


class JustificationCreate(JustificationBase):
    """O `parent_type`/`parent_id` são injetados pelo router (vêm da URL),
    não são esperados no body do cliente."""
    parent_type: JustificationParentType
    parent_id: UUID


class JustificationUpdate(BaseModel):
    """Atualização parcial: qualquer campo omitido mantém o valor atual."""
    registration_date: date | None = None
    corrective_action: str | None = None
    responsible: str | None = None
    solution_forecast: date | None = None
    under_arpe_governance: bool | None = None
    resolved: bool | None = None


class JustificationRead(JustificationBase):
    id: UUID
    parent_type: JustificationParentType
    parent_id: UUID
    model_config = ConfigDict(from_attributes=True)