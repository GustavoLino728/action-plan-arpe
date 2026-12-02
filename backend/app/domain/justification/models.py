import enum
import uuid
from datetime import date

from sqlalchemy import Boolean, Date, Enum, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, TimestampMixin


class JustificationParentType(str, enum.Enum):
    STEP = "step"
    KR = "kr"


class Justification(Base, TimestampMixin):
    """Justificativa de atraso — polimórfica.

    parent_type + parent_id identificam a entidade pai:
    - (STEP, <step_id>) → etapa
    - (KR,   <kr_id>)   → key result

    Não há FK para o pai (modelo polimórfico). O cascade de delete
    é garantido por triggers no banco (criados na migration).
    """
    __tablename__ = "justifications"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    parent_type: Mapped[JustificationParentType] = mapped_column(
        Enum(
            JustificationParentType,
            name="justification_parent_type",
            create_type=False,
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
    )
    parent_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), nullable=False
    )

    registration_date: Mapped[date] = mapped_column(Date, nullable=False)
    corrective_action: Mapped[str] = mapped_column(Text, nullable=False)
    responsible: Mapped[str] = mapped_column(String(255), nullable=False)
    solution_forecast: Mapped[date] = mapped_column(Date, nullable=False)
    under_arpe_governance: Mapped[bool] = mapped_column(Boolean, nullable=False)
    resolved: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)