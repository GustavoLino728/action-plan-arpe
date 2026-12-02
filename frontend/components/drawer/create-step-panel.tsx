'use client'

import * as React from 'react'
import { XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { usePlan } from '@/components/plan-provider'
import { Button } from '@/components/button'
import type { Status } from '@/lib/types'

const labelCls = 'text-xs font-medium text-ink'
const inputCls = 'h-9 w-full rounded-md border border-line bg-panel px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-teal/40 focus:border-teal'

export function CreateStepPanel({ krId, onClose }: { krId: string; onClose: () => void }) {
  const { addEtapa, etapas, krs } = usePlan()
  const kr = krs.find((k) => k.id === krId)
  const proximoNumero = etapas.filter((e) => e.krId === krId).length + 1

  const [form, setForm] = React.useState({
    nome: '', dataInicio: '', dataTermino: '', responsavel: '', status: 'a_iniciar' as Status,
  })
  const [saving, setSaving] = React.useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.nome.trim() || !form.dataInicio || !form.dataTermino || !form.responsavel.trim()) {
      toast.error('Preencha todos os campos.')
      return
    }
    setSaving(true)
    try {
      await addEtapa({
        krId, numero: proximoNumero, nome: form.nome, previsto: 0, realizado: 0,
        responsavel: form.responsavel, status: form.status,
        dataInicio: form.dataInicio, dataTermino: form.dataTermino,
      })
      toast.success('Etapa criada.')
      onClose()
    } catch (err: any) {
      toast.error(err.message || 'Erro ao criar etapa.')
    } finally { setSaving(false) }
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3 border-b border-line p-5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-ink-soft">Nova etapa</span>
          <h2 className="text-lg font-semibold text-ink text-balance">{kr?.nome ?? 'KR'}</h2>
          <span className="text-xs text-ink-soft">Etapa Nº {proximoNumero}</span>
        </div>
        <button onClick={onClose} className="rounded-md p-1.5 text-ink-soft hover:bg-line/10 hover:text-ink" aria-label="Fechar">
          <XIcon className="size-4" />
        </button>
      </header>
      <form id="create-etapa" onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Nome da etapa *</label>
            <input className={inputCls} value={form.nome} onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Data início prevista *</label>
              <input type="date" className={inputCls} value={form.dataInicio} onChange={(e) => setForm((f) => ({ ...f, dataInicio: e.target.value }))} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Data término prevista *</label>
              <input type="date" className={inputCls} value={form.dataTermino} onChange={(e) => setForm((f) => ({ ...f, dataTermino: e.target.value }))} required />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Responsável *</label>
            <input className={inputCls} value={form.responsavel} onChange={(e) => setForm((f) => ({ ...f, responsavel: e.target.value }))} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Status</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as Status }))}>
              <option value="a_iniciar">A Iniciar</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="concluido">Concluído</option>
              <option value="atrasado">Atrasado</option>
            </select>
          </div>
        </div>
      </form>
      <footer className="flex justify-end gap-2 border-t border-line p-4">
        <Button variant="outline" onClick={onClose} disabled={saving}>Cancelar</Button>
        <Button type="submit" form="create-etapa" disabled={saving}>{saving ? 'Salvando...' : 'Criar'}</Button>
      </footer>
    </>
  )
}