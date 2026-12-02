'use client'

import * as React from 'react'
import { ProgressBar } from '@/components/progress-bar'
import { StatusBadge } from '@/components/status-bagde'
import { formatDate } from '@/lib/plan-utils'
import type { KR } from '@/lib/types'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-soft">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  )
}

export function DadosKr({ kr }: { kr: KR }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Código">{kr.code ?? '—'}</Field>
        <Field label="Setor">{kr.setor || '—'}</Field>
        <Field label="Responsável">{kr.responsavel || '—'}</Field>
        <Field label="Status">
          {kr.status ? <StatusBadge status={kr.status} /> : '—'}
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Início previsto">{kr.dataInicio ? formatDate(kr.dataInicio) : '—'}</Field>
        <Field label="Término previsto">{kr.dataTermino ? formatDate(kr.dataTermino) : '—'}</Field>
        <Field label="Início realizado">
          {kr.dataInicioRealizado ? formatDate(kr.dataInicioRealizado) : '—'}
        </Field>
        <Field label="Término realizado">
          {kr.dataTerminoRealizado ? formatDate(kr.dataTerminoRealizado) : '—'}
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Meta">{kr.goal || '—'}</Field>
        <Field label="Progresso">
          <ProgressBar
            value={Math.round(kr.percentageProgress ?? 0)}
            tone={(kr.percentageProgress ?? 0) >= 100 ? 'success' : 'info'}
            showLabel
          />
        </Field>
      </div>
    </div>
  )
}