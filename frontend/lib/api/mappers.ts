import type {
  BackendActionPlanStepDTO,
  BackendJustificationDTO,
  BackendInitiativeDTO,
  BackendKeyResultDTO,
  BackendStepStatus,
  BackendStrategicPerspectiveDTO,
  BackendAuditLogDTO,
  BackendCommentDTO,
} from './dto'
import type {
  Etapa,
  Iniciativa,
  Justificativa,
  KR,
  PlanData,
  Status,
  LogEntry,
  Comment,
} from '@/lib/types'
import { expectedProgress } from '@/lib/plan-utils'

const BACKEND_TO_FRONTEND_STATUS: Record<BackendStepStatus, Status> = {
  'Not Started': 'a_iniciar',
  'In Progress': 'em_andamento',
  'Completed': 'concluido',
  'Delayed': 'atrasado',
}

const FRONTEND_TO_BACKEND_STATUS: Record<Status, BackendStepStatus> = {
  a_iniciar: 'Not Started',
  em_andamento: 'In Progress',
  concluido: 'Completed',
  atrasado: 'Delayed',
}

export function toFrontendStatus(s: BackendStepStatus): Status {
  return BACKEND_TO_FRONTEND_STATUS[s] ?? 'a_iniciar'
}

export function toBackendStatus(s: Status): BackendStepStatus {
  return FRONTEND_TO_BACKEND_STATUS[s]
}

export function mapJustificativa(dto: BackendJustificationDTO): Justificativa {
  return {
    id: dto.id,
    parentType: dto.parent_type,
    parentId: dto.parent_id,
    dataRegistro: dto.registration_date,
    acaoCorretiva: dto.corrective_action,
    responsavel: dto.responsible,
    previsaoSolucao: dto.solution_forecast,
    sobGovernanca: dto.under_arpe_governance,
    resolvido: dto.resolved,
  }
}

export function mapEtapa(dto: BackendActionPlanStepDTO): Etapa {
  const status = toFrontendStatus(dto.status)
  const previsto =
    status === 'concluido'
      ? 100
      : expectedProgress(dto.planned_start_date, dto.planned_end_date)
  const realizado =
    status === 'concluido' ? 100 : status === 'a_iniciar' ? 0 : 50

  return {
    id: dto.id,
    krId: dto.key_result_id,
    numero: dto.sequential_number,
    nome: dto.name,
    previsto,
    realizado,
    responsavel: dto.responsible,
    status,
    dataInicio: dto.planned_start_date,
    dataTermino: dto.planned_end_date,
    log: [],
  }
}

export function mapKR(dto: BackendKeyResultDTO, setor: string): KR {
  return {
    id: dto.id,
    iniciativaId: dto.initiative_id,
    nome: dto.name,
    setor,
    code: dto.code,
    goal: dto.goal,
    percentageProgress: dto.percentage_progress,
    dataInicio: dto.planned_start_date ?? undefined,
    dataTermino: dto.planned_end_date ?? undefined,
    dataInicioRealizado: dto.actual_start_date ?? undefined,
    dataTerminoRealizado: dto.actual_end_date ?? undefined,
    responsavel: dto.responsible ?? undefined,
    status: dto.status ? toFrontendStatus(dto.status) : undefined,
  }
}

export function mapIniciativa(
  dto: BackendInitiativeDTO,
  perspectiva: string,
  objetivo: string,
): Iniciativa {
  return {
    id: dto.id,
    strategic_perspective: perspectiva,
    objetivo,
    setor: dto.department?.name ?? '',
    departmentId: dto.department_id ?? null,
    nome: dto.name,
    gestor: dto.responsible_manager,
    descricao: dto.summary,
    valorTotal: dto.total_estimated_value || 'A definir',
    valor2026: dto.current_year_estimated_value || 'A definir',
  }
}

export function mapBackendTreeToPlanData(tree: BackendStrategicPerspectiveDTO[]): {
  data: PlanData
  treeRaw: BackendStrategicPerspectiveDTO[]
} {
  const iniciativas: Iniciativa[] = []
  const krs: KR[] = []
  const etapas: Etapa[] = []
  const justificativas: Justificativa[] = []

  for (const persp of tree) {
    for (const obj of persp.strategic_objectives ?? []) {
      for (const iniDto of obj.initiatives ?? []) {
        const ini = mapIniciativa(iniDto, persp.name, obj.name)
        iniciativas.push(ini)

        for (const krDto of iniDto.key_results ?? []) {
          krs.push(mapKR(krDto, ini.setor))

          for (const stepDto of krDto.steps ?? []) {
            etapas.push(mapEtapa(stepDto))
            for (const dto of stepDto.delay_justifications ?? []) {
              justificativas.push(mapJustificativa(dto))
            }
          }
        }
      }
    }
  }

  return {
    data: { iniciativas, krs, etapas, justificativas },
    treeRaw: tree,
  }
}

export function mapAuditLog(dto: BackendAuditLogDTO): LogEntry {
  const type: LogEntry['type'] =
    dto.action === 'commented'
      ? 'comentario'
      : dto.action === 'status_changed'
        ? 'status'
        : 'sistema'

  return {
    id: dto.id,
    date: dto.created_at.slice(0, 10),
    author: dto.user_name ?? 'Sistema',
    type,
    text: dto.message ?? '',
    changes: dto.changes ?? undefined,
  }
}

export function mapComment(dto: BackendCommentDTO): Comment {
  return {
    id: dto.id,
    parentType: dto.parent_type,
    parentId: dto.parent_id,
    userId: dto.user_id,
    author: dto.user_name ?? 'Sistema',
    message: dto.message,
    createdAt: dto.created_at,
  }
}

/** @deprecated use `mapComment` */
export const mapStepComment = mapComment