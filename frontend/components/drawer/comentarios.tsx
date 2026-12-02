'use client'

import * as React from 'react'
import { SendIcon } from 'lucide-react'
import { toast } from 'sonner'
import { usePlan } from '@/components/plan-provider'
import { Button } from '@/components/button'
import { mapComment } from '@/lib/api/mappers'
import { fetchKrComments, fetchStepComments } from '@/lib/api/services'
import type { Comment, EntityType } from '@/lib/types'

export function ComentariosTab({
  entityType,
  entityId,
}: {
  entityType: EntityType
  entityId: string
}) {
  const { addComment, deleteComment, addKrComment, deleteKrComment, currentUser } = usePlan()
  const [comments, setComments] = React.useState<Comment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [message, setMessage] = React.useState('')
  const [sending, setSending] = React.useState(false)
  const [refreshKey, setRefreshKey] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    const fetch = entityType === 'step' ? fetchStepComments : fetchKrComments
    fetch(entityId)
      .then((dtos) => { if (!cancelled) setComments(dtos.map(mapComment)) })
      .catch((err) => { if (!cancelled) toast.error(`Erro ao carregar comentários: ${err.message}`) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [entityType, entityId, refreshKey])

  async function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim()) return
    setSending(true)
    try {
      if (entityType === 'step') await addComment(entityId, message)
      else await addKrComment(entityId, message)
      setMessage('')
      setRefreshKey((k) => k + 1)
    } catch { /* toast exibido pelo handler */ } finally { setSending(false) }
  }

  async function handleDelete(commentId: string) {
    if (!confirm('Excluir este comentário?')) return
    try {
      if (entityType === 'step') await deleteComment(entityId, commentId)
      else await deleteKrComment(entityId, commentId)
      setRefreshKey((k) => k + 1)
    } catch { /* toast exibido */ }
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleSend} className="flex flex-col gap-2">
        <label className="text-xs font-medium text-ink">Novo comentário</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Escreva um comentário…"
          rows={3}
          className="w-full resize-none rounded-md border border-line bg-panel px-3 py-2 text-sm text-ink focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/40"
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={!message.trim() || sending}>
            <SendIcon className="size-3.5" />
            {sending ? 'Enviando...' : 'Comentar'}
          </Button>
        </div>
      </form>

      <div className="h-px bg-line/40" />

      {loading ? (
        <div className="rounded-md border border-dashed border-line p-6 text-center text-sm text-ink-soft">
          Carregando comentários...
        </div>
      ) : comments.length === 0 ? (
        <div className="rounded-md border border-dashed border-line p-6 text-center text-sm text-ink-soft">
          Nenhum comentário ainda. Seja o primeiro a comentar.
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {comments.map((c) => {
            const canDelete = currentUser?.id === c.userId || currentUser?.role === 'admin'
            return (
              <li key={c.id} className="flex flex-col gap-1 rounded-md border border-line bg-line/5 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">{c.author}</span>
                    <span className="text-ink-soft">·</span>
                    <span className="text-ink-soft">
                      {new Date(c.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {canDelete && (
                    <button type="button" onClick={() => handleDelete(c.id)} className="text-xs text-rose-600 hover:underline dark:text-rose-400">
                      Excluir
                    </button>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-sm text-ink">{c.message}</p>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}