'use client'

import * as React from 'react'
import { CheckCircleIcon, PlusIcon, InfoIcon } from 'lucide-react'
import { toast } from 'sonner'
import { usePlan } from '@/components/plan-provider'
import { Button } from '@/components/button'
import { TONE_TEXT, deadlineInfo, effectiveStatus, formatDate } from '@/lib/plan-utils'
import type { Etapa, EntityType, Justificativa, KR } from '@/lib/types'
import { cn } from '@/lib/utils'

const labelCls = 'text-xs font-medium text-ink'
const inputCls = 'h-9 w-full rounded-md border border-line bg-panel px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-teal/40 focus:border-teal'
const textareaCls = 'min-h-20 w-full rounded-md border border-line bg-panel px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-teal/40 focus:border-teal'

export function JustificativasTab({
  entityType,
  entityId,
  entity,
}: {
  entityType: EntityType
  entityId: string
  entity: Etapa | KR
}) {
  const {
    justificativas,
    addJustificativa,
    addKrJustificativa,
    updateJustificativa,
    deleteJustificativa,
  } = usePlan()
  const [adding, setAdding] = React.useState(false)

  const justs = justificativas.filter(
    (j) => j.parentType === entityType && j.parentId === entityId,
  )

  const status: 'concluido' | 'em_andamento' | 'a_iniciar' | 'atrasado' =
    'status' in entity && entity.status ? effectiveStatus(entity as Etapa) : 'a_iniciar'
  const canJustify = status === 'atrasado'

  const [form, setForm] = React.useState({
    dataRegistro: new Date().toISOString().slice(0, 10),
    acaoCorretiva: '',
    responsavel: ('responsavel' in entity ? entity.responsavel : '') ?? '',
    previsaoSolucao: '',
    sobGovernanca: true,
    resolvido: false,
  })

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!form.acaoCorretiva.trim()) {
      toast.error('Descreva a ação corretiva.')
      return
    }
    if (!form.previsaoSolucao) {
      toast.error('Informe a previsão de solução.')
      return
    }
    try {
      if (entityType === 'step') {
        await addJustificativa(entityId, form)
      } else {
        await addKrJustificativa(entityId, form)
      }
      toast.success('Justificativa registrada.')
      setAdding(false)
      setForm({
        dataRegistro: new Date().toISOString().slice(0, 10),
        acaoCorretiva: '',
        responsavel: ('responsavel' in entity ? entity.responsavel : '') ?? '',
        previsaoSolucao: '',
        sobGovernanca: true,
        resolvido: false,
      })
    } catch (err: any) {
      toast.error(err.message || 'Erro ao registrar.')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {!canJustify && (
        <div className="flex items-start gap-2 rounded-md border border-line bg-line/5 p-3 text-sm">
          <InfoIcon className="mt-0.5 size-4 shrink-0 text-ink-soft" />
          <p className="text-ink-soft">
            Justificativas de atraso só podem ser adicionadas quando {entityType === 'step' ? 'a etapa está' : 'o KR está'} com
            status <strong className="text-ink">Atrasado</strong>.
          </p>
        </div>
      )}

      {justs.length === 0 && !adding && (
        <div className="rounded-md border border-dashed border-line p-6 text-center text-sm text-ink-soft">
          Nenhuma justificativa registrada.
        </div>
      )}

      {justs.map((j: Justificativa) => (
        <div key={j.id} className="flex flex-col gap-2 rounded-md border border-line bg-line/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ink-soft">
              Registrada em {formatDate(j.dataRegistro)}
            </span>
            <div className="flex gap-1">
              {!j.resolvido && (
                <Button size="sm" variant="outline" onClick={() => updateJustificativa(j.id, { ...j, resolvido: true })}>
                  <CheckCircleIcon className="size-3.5" />
                  Resolver
                </Button>
              )}
              <Button size="sm" variant="ghost" className="text-rose-600 hover:text-rose-600" onClick={() => deleteJustificativa(j.id)}>
                Remover
              </Button>
            </div>
          </div>
          <p className="text-sm text-ink">{j.acaoCorretiva}</p>
          <div className="grid gap-2 text-xs text-ink-soft sm:grid-cols-2">
            <span>Responsável: {j.responsavel || '—'}</span>
            <span>Previsão: {j.previsaoSolucao ? formatDate(j.previsaoSolucao) : '—'}</span>
            <span>Governança ARPE: {j.sobGovernanca ? 'Sim' : 'Não'}</span>
            <span>Resolvido: {j.resolvido ? 'Sim' : 'Não'}</span>
          </div>
        </div>
      ))}

      {adding && canJustify ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-3 rounded-md border border-line p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-ink">Nova justificativa</h3>
            <button type="button" onClick={() => setAdding(false)} className="text-xs text-ink-soft hover:text-ink">
              Cancelar
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Ação corretiva *</label>
            <textarea
              className={textareaCls}
              value={form.acaoCorretiva}
              onChange={(e) => setForm((f) => ({ ...f, acaoCorretiva: e.target.value }))}
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Data de registro</label>
              <input type="date" className={inputCls} value={form.dataRegistro} onChange={(e) => setForm((f) => ({ ...f, dataRegistro: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Responsável</label>
              <input className={inputCls} value={form.responsavel} onChange={(e) => setForm((f) => ({ ...f, responsavel: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Previsão de solução *</label>
              <input type="date" className={inputCls} value={form.previsaoSolucao} onChange={(e) => setForm((f) => ({ ...f, previsaoSolucao: e.target.value }))} required />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input id={`gov-${entityId}`} type="checkbox" checked={form.sobGovernanca} onChange={(e) => setForm((f) => ({ ...f, sobGovernanca: e.target.checked }))} />
              <label htmlFor={`gov-${entityId}`} className="text-xs font-medium text-ink">Sob governança ARPE</label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setAdding(false)}>Cancelar</Button>
            <Button type="submit" size="sm">Salvar</Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col gap-2">
          <Button
            variant="outline"
            onClick={() => setAdding(true)}
            disabled={!canJustify}
            className="self-start"
            title={canJustify ? 'Adicionar justificativa' : 'Apenas etapas/KRs com status "Atrasado" podem ter justificativa'}
          >
            <PlusIcon className="size-4" />
            Adicionar justificativa
          </Button>
        </div>
      )}
    </div>
  )
}