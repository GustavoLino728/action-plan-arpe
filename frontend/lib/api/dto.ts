export type BackendStepStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Delayed'
export type BackendParentType = 'step' | 'kr'

export interface BackendJustificationDTO {
  id: string
  parent_type: BackendParentType
  parent_id: string
  registration_date: string
  corrective_action: string
  responsible: string
  solution_forecast: string
  under_arpe_governance: boolean
  resolved: boolean
}

/** @deprecated use `BackendJustificationDTO` */
export type BackendDelayJustificationDTO = BackendJustificationDTO

export interface BackendActionPlanStepDTO {
  id: string
  key_result_id: string
  sequential_number: number
  name: string
  planned_start_date: string
  planned_end_date: string
  actual_start_date: string | null
  actual_end_date: string | null
  responsible: string
  status: BackendStepStatus
  delay_justifications?: BackendJustificationDTO[]
}

export interface BackendKeyResultDTO {
  id: string
  initiative_id: string
  code: string
  name: string
  goal: string
  percentage_progress: number
  planned_start_date?: string | null
  planned_end_date?: string | null
  actual_start_date?: string | null
  actual_end_date?: string | null
  responsible?: string | null
  status?: BackendStepStatus | null
  steps?: BackendActionPlanStepDTO[]
}

export interface BackendDepartmentDTO {
  id: string
  name: string
  acronym: string | null
  is_oversight: boolean
}

export interface BackendInitiativeDTO {
  id: string
  strategic_objective_id: string
  name: string
  responsible_manager: string
  summary: string
  total_estimated_value: string | null
  current_year_estimated_value: string | null
  department_id: string | null
  department: BackendDepartmentDTO | null
  key_results?: BackendKeyResultDTO[]
}

export interface BackendStrategicObjectiveDTO {
  id: string
  strategic_perspective_id: string
  name: string
  initiatives?: BackendInitiativeDTO[]
}

export interface BackendStrategicPerspectiveDTO {
  id: string
  name: string
  strategic_objectives?: BackendStrategicObjectiveDTO[]
}

export interface BackendAuditLogDTO {
  id: string
  entity_type: string
  entity_id: string
  action: string
  user_id: string | null
  user_name: string | null
  changes: Record<string, { old: unknown; new: unknown }> | null
  message: string | null
  created_at: string
}

// ───── Comment (novo nome) ─────
export interface BackendCommentDTO {
  id: string
  parent_type: BackendParentType
  parent_id: string
  user_id: string | null
  user_name: string | null
  message: string
  created_at: string
}

/** @deprecated use `BackendCommentDTO` */
export type BackendStepCommentDTO = BackendCommentDTO