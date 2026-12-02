from fastapi import APIRouter
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.permissions import can_view_all_initiatives
from app.dependencies import DBSession, CurrentUser
from app.domain.strategic_perspective.models import StrategicPerspective
from app.domain.strategic_objective.models import StrategicObjective
from app.domain.strategic_initiative.models import StrategicInitiative
from app.domain.key_result.models import KeyResult
from app.domain.action_plan_step.models import ActionPlanStep
from app.domain.justification.models import Justification, JustificationParentType

router = APIRouter(prefix="/api/v1/strategic-map", tags=["ARPE - Mapa Estratégico"])


@router.get("/tree")
async def get_strategic_map_tree(db: DBSession, current_user: CurrentUser):
    stmt = (
        select(StrategicPerspective)
        .options(
            selectinload(StrategicPerspective.strategic_objectives)
            .selectinload(StrategicObjective.initiatives)
            .selectinload(StrategicInitiative.key_results)
            .selectinload(KeyResult.steps)
        )
    )
    result = await db.execute(stmt)
    perspectives = list(result.scalars().all())

    step_ids = [
        step.id
        for p in perspectives
        for o in p.strategic_objectives
        for i in o.initiatives
        for kr in i.key_results
        for step in kr.steps
    ]

    justifications_by_step: dict = {}
    if step_ids:
        justif_result = await db.execute(
            select(Justification)
            .where(
                Justification.parent_type == JustificationParentType.STEP,
                Justification.parent_id.in_(step_ids),
            )
            .order_by(Justification.created_at)
        )
        for j in justif_result.scalars().all():
            justifications_by_step.setdefault(j.parent_id, []).append(j)

    for p in perspectives:
        for o in p.strategic_objectives:
            for i in o.initiatives:
                for kr in i.key_results:
                    for step in kr.steps:
                        step.delay_justifications = justifications_by_step.get(step.id, [])

    if not can_view_all_initiatives(current_user):
        user_dept = current_user.department_id
        for p in perspectives:
            for o in p.strategic_objectives:
                o.initiatives = [
                    i for i in o.initiatives if i.department_id == user_dept
                ]

    return perspectives