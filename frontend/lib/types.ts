export type Status = 'concluido' | 'em_andamento' | 'a_iniciar' | 'atrasado'

/** Entidade pai de justificativa ou comentário. */
export type EntityType = 'step' | 'kr'

export interface LogEntry {
  id: string
  date: string
  author: string
  type: 'comentario' | 'status' | 'sistema'
  text: string
  changes?: Record<string, { old: unknown; new: unknown }>
}

export interface Iniciativa {
  id: string
  strategic_perspective: string
  objetivo: string
  setor: string
  departmentId: string | null
  nome: string
  gestor: string
  descricao: string
  valorTotal: string
  valor2026: string
}

export type IniciativaInput = Omit<Iniciativa, 'id'>

export interface KR {
  id: string
  iniciativaId: string
  nome: string
  setor: string
  code?: string
  goal?: string
  percentageProgress?: number
  dataInicio?: string
  dataTermino?: string
  dataInicioRealizado?: string
  dataTerminoRealizado?: string
  responsavel?: string
  status?: Status
}

export type KRInput = Omit<KR, 'id'>

export interface Etapa {
  id: string
  krId: string
  numero: number
  nome: string
  previsto: number
  realizado: number
  responsavel: string
  status: Status
  dataInicio: string
  dataTermino: string
  log: LogEntry[]
}

export type EtapaInput = Omit<Etapa, 'id' | 'log'>

// ───── Justificativa: agora polimórfica (step ou kr) ─────
export interface Justificativa {
  id: string
  parentType: EntityType
  parentId: string
  dataRegistro: string
  acaoCorretiva: string
  responsavel: string
  previsaoSolucao: string
  sobGovernanca: boolean
  resolvido: boolean
}

/** Inputs de update/criação não carregam parentType/parentId (vêm da URL). */
export type JustificativaInput = Omit<
  Justificativa,
  'id' | 'parentType' | 'parentId'
>

export interface PlanData {
  iniciativas: Iniciativa[]
  krs: KR[]
  etapas: Etapa[]
  justificativas: Justificativa[]
}

export interface EtapaRow extends Etapa {
  kr: KR
  iniciativa: Iniciativa
}

// ───── Comment: agora polimórfico (step ou kr) ─────
export interface Comment {
  id: string
  parentType: EntityType
  parentId: string
  userId: string | null
  author: string
  message: string
  createdAt: string
}

/** @deprecated use `Comment` — mantido para não quebrar imports existentes. */
export type StepComment = Comment

export interface Filters {
  strategic_perspective: string
  setor: string
  responsavel: string
  status: string
  de: string
  ate: string
}

export const EMPTY_FILTERS: Filters = {
  strategic_perspective: 'todas',
  setor: 'todos',
  responsavel: 'todos',
  status: 'todos',
  de: '',
  ate: '',
}