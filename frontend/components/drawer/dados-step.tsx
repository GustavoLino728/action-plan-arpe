'use client'

import * as React from 'react'
import { ProgressBar } from '@/components/progress-bar'
import { StatusBadge } from '@/components/status-bagde'
import { formatDate } from '@/lib/plan-utils'
import type { Etapa } from '@/lib/types'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-ink-soft">{label}</dt>
      <dd className="text-sm text-ink">{children}</dd>
    </div>
  )
}

export function DadosStep({ etapa }: { etapa: Etapa }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Responsável">{etapa.responsavel}</Field>
        <Field label="Status"><StatusBadge status={etapa.status} /></Field>
        <Field label="Data início prevista">{formatDate(etapa.dataInicio)}</Field>
        <Field label="Data término prevista">{formatDate(etapa.dataTermino)}</Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Progresso previsto">
          <ProgressBar value={etapa.previsto} tone="muted" showLabel />
        </Field>
        <Field label="Progresso realizado">
          <ProgressBar
            value={etapa.realizado}
            tone={etapa.status === 'atrasado' ? 'danger' : etapa.status === 'concluido' ? 'success' : 'info'}
            showLabel
          />
        </Field>
      </div>
    </div>
  )
}