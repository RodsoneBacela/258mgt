// app/(dashboard)/audits/[id]/checklist-form.tsx
'use client'

import { useTransition, useState } from 'react'
import {
  updateAuditItemAction,
  startAuditAction,
  completeAuditAction,
} from '@/actions/audits.actions'
import type { AuditItemResult, AuditStatus } from '@prisma/client'
import { AUDIT_ITEM_RESULT_LABELS } from '@/lib/schemas/audit.schema'
import { EvidenceUpload } from '@/components/ui/evidence-upload'

type EvidenceItem = {
  id:         string
  fileName:   string
  fileType:   string
  mimeType:   string
  size:       number
  storageUrl: string
  createdAt:  string
}

// ─── Form inline por item do checklist ───
export function AuditChecklistForm({
  itemId,
  auditId,
  auditStatus,
  currentResult,
  currentEvidence,
  currentNotes,
  evidences,
}: {
  itemId:          string
  auditId:         string
  auditStatus:     AuditStatus
  currentResult:   AuditItemResult
  currentEvidence: string
  currentNotes:    string
  evidences:       EvidenceItem[]
}) {
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved]            = useState(false)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaved(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateAuditItemAction(itemId, auditId, formData)
      if (result?.success) setSaved(true)
    })
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%', border: '1px solid var(--line)', borderRadius: '2px',
    padding: '6px 10px', fontFamily: 'var(--font-mono)', fontSize: '11px',
    color: 'var(--charcoal)', background: 'white', outline: 'none',
  }

  const isReadOnly = auditStatus === 'COMPLETED' || auditStatus === 'CANCELLED'

  return (
    <div style={{ borderTop: '1px dashed var(--line)' }}>
      {/* Form de resultado/evidência/notas — separado do upload */}
      {!isReadOnly && (
        <form
          onSubmit={handleSubmit}
          style={{ padding: '12px 20px 16px', background: 'var(--parchment)', display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '140px' }}>
            <label style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>Resultado</label>
            <select name="result" defaultValue={currentResult} style={fieldStyle}>
              {Object.entries(AUDIT_ITEM_RESULT_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '180px' }}>
            <label style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>Evidência (texto)</label>
            <input name="evidence" defaultValue={currentEvidence} placeholder="Referência ao documento, observação..." style={fieldStyle} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '180px' }}>
            <label style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>Notas</label>
            <input name="notes" defaultValue={currentNotes} placeholder="Observações adicionais..." style={fieldStyle} />
          </div>

          <button
            type="submit"
            disabled={isPending}
            style={{ padding: '7px 16px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '2px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1, flexShrink: 0 }}
          >
            {saved ? '✓ Guardado' : isPending ? 'A guardar...' : 'Guardar'}
          </button>
        </form>
      )}

      {/* Upload de ficheiros — fora do form para não interferir com submit */}
      <div style={{ padding: '12px 20px', background: 'var(--parchment)', borderTop: isReadOnly ? 'none' : '1px solid var(--line)' }}>
        <EvidenceUpload
          entityId={itemId}
          entity="auditItem"
          folder="audits"
          evidences={evidences}
          readOnly={isReadOnly}
        />
      </div>
    </div>
  )
}

// ─── Painel de acções da auditoria ───
export function AuditActionsPanel({
  auditId,
  status,
  progressPct,
  nonConformCount,
}: {
  auditId:         string
  status:          AuditStatus
  progressPct:     number
  nonConformCount: number
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)
  const [ncrInfo, setNcrInfo]        = useState<string | null>(null)

  function handleStart() {
    startTransition(async () => {
      const result = await startAuditAction(auditId)
      if (result?.error) setError(result.error)
    })
  }

  function handleComplete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await completeAuditAction(auditId, formData)
      if (result?.error) setError(result.error)
      else if (result?.success) {
        setNcrInfo(result.ncrCount > 0
          ? `✓ Concluída. ${result.ncrCount} NC${result.ncrCount !== 1 ? 's' : ''} gerada${result.ncrCount !== 1 ? 's' : ''} automaticamente.`
          : '✓ Auditoria concluída sem não conformidades.'
        )
      }
    })
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%', border: '1px solid var(--line)', borderRadius: '2px',
    padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '12px',
    color: 'var(--charcoal)', background: 'white', outline: 'none', resize: 'vertical',
  }

  if (status === 'COMPLETED' || status === 'CANCELLED') return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {status === 'PLANNED' && (
        <button
          onClick={handleStart}
          disabled={isPending}
          style={{ padding: '10px', background: 'var(--moss)', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
        >
          {isPending ? 'A iniciar...' : 'Iniciar Auditoria'}
        </button>
      )}

      {status === 'IN_PROGRESS' && (
        <form onSubmit={handleComplete} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
            Progresso: {progressPct}% · {nonConformCount} não conforme{nonConformCount !== 1 ? 's' : ''}
          </div>
          <div>
            <label style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)', display: 'block', marginBottom: '6px' }}>
              Sumário da Auditoria <span style={{ color: 'var(--rust)' }}>*</span>
            </label>
            <textarea
              name="summary"
              required
              rows={4}
              placeholder="Sumário executivo dos resultados da auditoria..."
              style={fieldStyle}
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            style={{ padding: '10px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
          >
            {isPending ? 'A concluir...' : 'Concluir Auditoria'}
          </button>
        </form>
      )}

      {error && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px 10px', borderRadius: '3px' }}>
          {error}
        </span>
      )}

      {ncrInfo && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#2A3A1A', background: '#C8D8B0', padding: '8px 10px', borderRadius: '3px', lineHeight: 1.5 }}>
          {ncrInfo}
        </span>
      )}

    </div>
  )
}