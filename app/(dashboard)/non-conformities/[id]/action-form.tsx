// app/(dashboard)/non-conformities/[id]/action-form.tsx
'use client'

import { useTransition, useState } from 'react'
import { updateNcrAction } from '@/actions/ncr.actions'
import {
  createCorrectiveActionAction,
  updateCorrectiveActionAction,
} from '@/actions/corrective-actions.actions'
import { NCR_STATUS_LABELS } from '@/lib/schemas/ncr.schema'
import {
  ACTION_TYPE_LABELS,
  ACTION_STATUS_LABELS,
  ACTION_EFFECTIVENESS_LABELS,
} from '@/lib/schemas/corrective-action.schema'
import { EvidenceUpload } from '@/components/ui/evidence-upload'
import type { NcrStatus, ActionStatus } from '@prisma/client'

type User = { id: string; name: string; role: string }

type EvidenceItem = {
  id:         string
  fileName:   string
  fileType:   string
  mimeType:   string
  size:       number
  storageUrl: string
  createdAt:  string
}

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Admin', SST_TECHNICIAN: 'Técnico SST', SUPERVISOR: 'Supervisor',
}

const fieldStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--line)', borderRadius: '2px',
  padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '12px',
  color: 'var(--charcoal)', background: 'white', outline: 'none',
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)',
  display: 'block', marginBottom: '5px',
}

// ─── Painel lateral de actualização da NC ───
export function NcrSidePanel({ ncrId, currentStatus, currentResponsibleId, currentDueDate, users }: {
  ncrId:                string
  currentStatus:        NcrStatus
  currentResponsibleId: string
  currentDueDate:       string
  users:                User[]
}) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess]        = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null); setSuccess(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateNcrAction(ncrId, formData)
      if (result?.error) setError(result.error)
      else setSuccess(true)
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={labelStyle}>Status</label>
        <select name="status" defaultValue={currentStatus} style={fieldStyle}>
          {Object.entries(NCR_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div>
        <label style={labelStyle}>Responsável</label>
        <select name="responsibleId" defaultValue={currentResponsibleId} style={fieldStyle}>
          {users.map(u => <option key={u.id} value={u.id}>{u.name} · {ROLE_LABEL[u.role] ?? u.role}</option>)}
        </select>
      </div>
      <div>
        <label style={labelStyle}>Prazo</label>
        <input name="dueDate" type="date" defaultValue={currentDueDate} style={fieldStyle} />
      </div>
      {error   && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px', borderRadius: '3px' }}>{error}</span>}
      {success && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#2A3A1A', background: '#C8D8B0', padding: '8px', borderRadius: '3px' }}>✓ Actualizado</span>}
      <button type="submit" disabled={isPending} style={{ padding: '10px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}>
        {isPending ? 'A guardar...' : 'Guardar'}
      </button>
    </form>
  )
}

// ─── Formulário de nova Ação Corretiva ───
export function NewActionForm({ ncrId, users }: { ncrId: string; users: User[] }) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess]        = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null); setSuccess(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createCorrectiveActionAction(ncrId, formData)
      if (result?.error) setError(result.error)
      else { setSuccess(true); (e.target as HTMLFormElement).reset() }
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', background: 'var(--parchment)', borderRadius: '3px', border: '1px solid var(--line)' }}>
      <div>
        <label style={labelStyle}>Descrição da Acção <span style={{ color: 'var(--rust)' }}>*</span></label>
        <textarea name="description" required rows={3} placeholder="Descreva a acção corretiva a implementar..." style={{ ...fieldStyle, resize: 'vertical' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={labelStyle}>Tipo <span style={{ color: 'var(--rust)' }}>*</span></label>
          <select name="type" required style={fieldStyle}>
            <option value="">Selecionar...</option>
            {Object.entries(ACTION_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Prazo <span style={{ color: 'var(--rust)' }}>*</span></label>
          <input name="dueDate" type="date" required style={fieldStyle} />
        </div>
      </div>
      <div>
        <label style={labelStyle}>Responsável <span style={{ color: 'var(--rust)' }}>*</span></label>
        <select name="responsibleId" required style={fieldStyle}>
          <option value="">Selecionar...</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name} · {ROLE_LABEL[u.role] ?? u.role}</option>)}
        </select>
      </div>
      {error   && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px', borderRadius: '3px' }}>{error}</span>}
      {success && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#2A3A1A', background: '#C8D8B0', padding: '8px', borderRadius: '3px' }}>✓ Acção criada com sucesso</span>}
      <button type="submit" disabled={isPending} style={{ padding: '10px', background: 'var(--moss)', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
        {isPending ? 'A criar...' : 'Criar Acção Corretiva'}
      </button>
    </form>
  )
}

// ─── Form de update inline de AC ───
export function ActionUpdateForm({
  actionId,
  ncrId,
  currentStatus,
  currentEvidence,
  currentEffectiveness,
  evidences,
}: {
  actionId:             string
  ncrId:                string
  currentStatus:        ActionStatus
  currentEvidence:      string
  currentEffectiveness: string
  evidences:            EvidenceItem[]
}) {
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved]            = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null); setSaved(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateCorrectiveActionAction(actionId, ncrId, formData)
      if (result?.error) setError(result.error)
      else setSaved(true)
    })
  }

  const showEffectiveness = ['COMPLETED', 'VERIFIED'].includes(currentStatus)

  return (
    <div style={{ borderTop: '1px dashed var(--line)' }}>
      <form
        onSubmit={handleSubmit}
        style={{ padding: '12px 16px', background: 'var(--parchment)', display: 'flex', gap: '12px', alignItems: 'flex-end', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '130px' }}>
          <label style={{ ...labelStyle, fontSize: '8px' }}>Status</label>
          <select name="status" defaultValue={currentStatus} style={{ ...fieldStyle, padding: '6px 10px', fontSize: '11px' }}>
            {Object.entries(ACTION_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '160px' }}>
          <label style={{ ...labelStyle, fontSize: '8px' }}>Evidência (texto)</label>
          <input name="evidence" defaultValue={currentEvidence} placeholder="Referência, número de documento..." style={{ ...fieldStyle, padding: '6px 10px', fontSize: '11px' }} />
        </div>
        {showEffectiveness && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '150px' }}>
            <label style={{ ...labelStyle, fontSize: '8px' }}>Eficácia</label>
            <select name="effectiveness" defaultValue={currentEffectiveness} style={{ ...fieldStyle, padding: '6px 10px', fontSize: '11px' }}>
              <option value="">Selecionar...</option>
              {Object.entries(ACTION_EFFECTIVENESS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '130px' }}>
          <label style={{ ...labelStyle, fontSize: '8px' }}>Data Conclusão</label>
          <input name="completedAt" type="date" style={{ ...fieldStyle, padding: '6px 10px', fontSize: '11px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {error && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--rust)' }}>{error}</span>}
          <button type="submit" disabled={isPending} style={{ padding: '7px 16px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '2px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1, whiteSpace: 'nowrap' }}>
            {saved ? '✓ Guardado' : isPending ? '...' : 'Guardar'}
          </button>
        </div>
      </form>

      {/* Upload de ficheiros — separado do form para não interferir com o submit */}
      <div style={{ padding: '12px 16px', background: 'var(--parchment)', borderTop: '1px solid var(--line)' }}>
        <EvidenceUpload
          entityId={actionId}
          entity="correctiveAction"
          folder="corrective-actions"
          evidences={evidences}
          readOnly={currentStatus === 'VERIFIED'}
        />
      </div>
    </div>
  )
}