'use client'

import * as React from 'react'
import { XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { usePlan } from '@/components/plan-provider'
import { Button } from '@/components/button'
import type { Status } from '@/lib/types'

const labelCls = 'text-xs font-medium text-ink'
const inputCls = 'h-9 w-full rounded-md border border-line bg-panel px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-teal/40 focus:border-teal'

export function EditKrPanel({ krId, onClose }: { krId: string; onClose: () => void }) {
  const { krs, updateKr } = usePlan()
  const kr = krs.find((k) => k.id === krId)
  const [form, setForm] = React.useState(() =>
    kr
      ? {
          nome: kr.nome,
          setor: kr.setor,
          code: kr.code ?? '',
          goal: kr.goal ?? '',
          dataInicio: kr.dataInicio ?? '',
          dataTermino: kr.dataTermino ?? '',
          responsavel: kr.responsavel ?? '',
          status: (kr.status ?? 'a_iniciar') as Status,
        }
      : null,
  )
  const [saving, setSaving] = React.useState(false)

  if (!kr || !form) {
    return (
      <>
        <header className="border-b border-line p-5"><h2 className="text-lg font-semibold text-ink">KR não encontrado</h2></header>
        <footer className="mt-auto flex justify-end gap-2 border-t border-line p-4"><Button variant="outline" onClick={onClose}>Fechar</Button></footer>
      </>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!kr || !form) return
    setSaving(true)
    try {
      await updateKr(krId, {
        iniciativaId: kr.iniciativaId,
        nome: form.nome,
        setor: form.setor,
        dataInicio: form.dataInicio,
        dataTermino: form.dataTermino,
        responsavel: form.responsavel,
        status: form.status,
      })
      toast.success('KR atualizado.')
      onClose()
    } catch (err: any) { toast.error(err.message || 'Erro ao atualizar KR.') } finally { setSaving(false) }
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3 border-b border-line p-5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-ink-soft">Editar KR {kr.code ? `· ${kr.code}` : ''}</span>
          <h2 className="text-lg font-semibold text-ink text-balance">{kr.nome}</h2>
        </div>
        <button onClick={onClose} className="rounded-md p-1.5 text-ink-soft hover:bg-line/10 hover:text-ink" aria-label="Fechar">
          <XIcon className="size-4" />
        </button>
      </header>
      <form id="edit-kr" onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 p-5">
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Nome do KR *</label>
            <input className={inputCls} value={form.nome} onChange={(e) => setForm((f) => f && ({ ...f, nome: e.target.value }))} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Setor</label>
              <input className={inputCls} value={form.setor} onChange={(e) => setForm((f) => f && ({ ...f, setor: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Responsável</label>
              <input className={inputCls} value={form.responsavel} onChange={(e) => setForm((f) => f && ({ ...f, responsavel: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Início previsto</label>
              <input type="date" className={inputCls} value={form.dataInicio} onChange={(e) => setForm((f) => f && ({ ...f, dataInicio: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Término previsto</label>
              <input type="date" className={inputCls} value={form.dataTermino} onChange={(e) => setForm((f) => f && ({ ...f, dataTermino: e.target.value }))} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>Status</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm((f) => f && ({ ...f, status: e.target.value as Status }))}>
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
        <Button type="submit" form="edit-kr" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button>
      </footer>
    </>
  )
}