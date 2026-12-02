'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { mapAuditLog } from '@/lib/api/mappers'
import { fetchAuditLogs } from '@/lib/api/services'
import { fieldLabel, formatChangeValue } from '@/lib/audit-labels'
import { formatDate } from '@/lib/plan-utils'
import type { EntityType, LogEntry } from '@/lib/types'

export function HistoricoTab({
  entityType,
  entityId,
}: {
  entityType: EntityType
  entityId: string
}) {
  const [logs, setLogs] = React.useState<LogEntry[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    const backendType = entityType === 'step' ? 'step' : 'key_result'
    fetchAuditLogs(backendType, entityId)
      .then((dtos) => { if (!cancelled) setLogs(dtos.map(mapAuditLog)) })
      .catch((err) => { if (!cancelled) toast.error(`Erro ao carregar histórico: ${err.message}`) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [entityType, entityId])

  if (loading) {
    return <div className="rounded-md border border-dashed border-line p-6 text-center text-sm text-ink-soft">Carregando histórico...</div>
  }

  if (logs.length === 0) {
    return <div className="rounded-md border border-dashed border-line p-6 text-center text-sm text-ink-soft">Nenhuma alteração registrada.</div>
  }

  return (
    <ul className="flex flex-col gap-3">
      {logs.map((entry) => {
        const hasChanges = entry.changes && Object.keys(entry.changes).length > 0
        return (
          <li key={entry.id} className="flex flex-col gap-1 rounded-md border border-line bg-line/5 p-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-ink">{entry.author}</span>
              <span className="text-ink-soft">·</span>
              <span className="text-ink-soft">{formatDate(entry.date)}</span>
              <span className={entry.type === 'status' ? 'rounded-md bg-info/10 px-1.5 py-0.5 text-[10px] font-medium text-info' : 'rounded-md bg-line/40 px-1.5 py-0.5 text-[10px] font-medium text-ink-soft'}>
                {entry.type === 'status' ? 'Status' : 'Sistema'}
              </span>
            </div>
            {entry.text && <p className="text-sm text-ink">{entry.text}</p>}
            {hasChanges && (
              <ul className="mt-1 flex flex-col gap-0.5 text-xs text-ink-soft">
                {Object.entries(entry.changes!).map(([field, diff]) => (
                  <li key={field}>
                    <span className="font-medium text-ink">{fieldLabel(field)}</span>
                    {': '}
                    <span className="line-through opacity-60">{formatChangeValue(field, diff.old)}</span>
                    {' → '}
                    <span className="font-medium text-ink">{formatChangeValue(field, diff.new)}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ul>
  )
}