'use client'

import * as React from 'react'
import { XIcon } from 'lucide-react'
import { usePlan, type DrawerTab } from '@/components/plan-provider'
import { Button } from '@/components/button'
import { StatusBadge } from '@/components/status-bagde'
import { TONE_TEXT, deadlineInfo, effectiveStatus } from '@/lib/plan-utils'
import { cn } from '@/lib/utils'
import type { Etapa, KR } from '@/lib/types'
import { CreateStepPanel } from './drawer/create-step-panel'
import { EditStepPanel } from './drawer/edit-step-panel'
import { EditKrPanel } from './drawer/edit-kr-panel'
import { DadosStep } from './drawer/dados-step'
import { DadosKr } from './drawer/dados-kr'
import { JustificativasTab } from './drawer/justificativas'
import { ComentariosTab } from './drawer/comentarios'
import { HistoricoTab } from './drawer/historico'

const TABS: { id: DrawerTab; label: string }[] = [
  { id: 'dados', label: 'Dados' },
  { id: 'justificativas', label: 'Justificativas' },
  { id: 'comentarios', label: 'Comentários' },
  { id: 'historico', label: 'Histórico' },
]

export function EntityDrawer() {
  const { drawer, closeDrawer } = usePlan()
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const isOpen = drawer.open

  React.useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (isOpen && !el.open) el.showModal()
    if (!isOpen && el.open) el.close()
  }, [isOpen])

  return (
    <dialog
      ref={dialogRef}
      onClose={closeDrawer}
      onClick={(e) => { if (e.target === dialogRef.current) closeDrawer() }}
      className="m-0 ml-auto h-[100dvh] max-h-[100dvh] w-[min(100vw,42rem)] max-w-none rounded-none border-l border-line bg-panel p-0 text-ink shadow-2xl backdrop:bg-black/50"
    >
      {isOpen && (
        <div className="flex h-full flex-col">
          {drawer.mode === 'create' && <CreateStepPanel krId={drawer.krId} onClose={closeDrawer} />}
          {drawer.mode === 'edit' && drawer.entityType === 'step' && <EditStepPanel stepId={drawer.id} onClose={closeDrawer} />}
          {drawer.mode === 'edit' && drawer.entityType === 'kr' && <EditKrPanel krId={drawer.id} onClose={closeDrawer} />}
          {drawer.mode === 'view' && (
            <ViewShell entityType={drawer.entityType} entityId={drawer.id} initialTab={drawer.tab} onClose={closeDrawer} />
          )}
        </div>
      )}
    </dialog>
  )
}

function ViewShell({
  entityType,
  entityId,
  initialTab,
  onClose,
}: {
  entityType: 'step' | 'kr'
  entityId: string
  initialTab: DrawerTab
  onClose: () => void
}) {
  const { etapas, krs, openEdit, openKrEdit } = usePlan()
  const [activeTab, setActiveTab] = React.useState<DrawerTab>(initialTab)

  const entity: Etapa | KR | undefined =
    entityType === 'step' ? etapas.find((e) => e.id === entityId) : krs.find((k) => k.id === entityId)

  if (!entity) {
    return (
      <>
        <header className="border-b border-line p-5"><h2 className="text-lg font-semibold text-ink">Registro não encontrado</h2></header>
        <footer className="mt-auto flex justify-end gap-2 border-t border-line p-4"><Button variant="outline" onClick={onClose}>Fechar</Button></footer>
      </>
    )
  }

  const isStep = entityType === 'step'
  const step = isStep ? (entity as Etapa) : null
  const kr = !isStep ? (entity as KR) : null

  const title = isStep ? step!.nome : kr!.nome
  const subtitle = isStep
    ? `Etapa Nº ${step!.numero}`
    : `KR${kr!.code ? ` · ${kr!.code}` : ''}`

  const status = isStep ? effectiveStatus(step!) : (kr!.status ?? 'a_iniciar')
  const deadline = isStep ? deadlineInfo(step!) : null

  return (
    <>
      <header className="flex items-start justify-between gap-3 border-b border-line p-5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-ink-soft">{subtitle}</span>
          <h2 className="text-lg font-semibold text-ink text-balance">{title}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
            <StatusBadge status={status} />
            {isStep && step!.responsavel && (<><span>·</span><span>{step!.responsavel}</span></>)}
            {!isStep && kr!.responsavel && (<><span>·</span><span>{kr!.responsavel}</span></>)}
            {deadline && (<><span>·</span><span className={cn('font-medium', TONE_TEXT[deadline.tone])}>{deadline.label}</span></>)}
          </div>
        </div>
        <button onClick={onClose} className="rounded-md p-1.5 text-ink-soft hover:bg-line/10 hover:text-ink" aria-label="Fechar">
          <XIcon className="size-4" />
        </button>
      </header>

      <div className="flex gap-1 border-b border-line px-5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'border-b-2 px-3 py-2 text-sm font-medium transition-colors',
              activeTab === tab.id ? 'border-teal text-teal' : 'border-transparent text-ink-soft hover:text-ink',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {activeTab === 'dados' && (isStep ? <DadosStep etapa={step!} /> : <DadosKr kr={kr!} />)}
        {activeTab === 'justificativas' && <JustificativasTab entityType={entityType} entityId={entityId} entity={entity} />}
        {activeTab === 'comentarios' && <ComentariosTab entityType={entityType} entityId={entityId} />}
        {activeTab === 'historico' && <HistoricoTab entityType={entityType} entityId={entityId} />}
      </div>

      <footer className="flex justify-end gap-2 border-t border-line p-4">
        <Button variant="outline" onClick={onClose}>Fechar</Button>
        <Button onClick={() => (isStep ? openEdit(entityId) : openKrEdit(entityId))}>Editar</Button>
      </footer>
    </>
  )
}