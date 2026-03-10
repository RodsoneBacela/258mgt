// app/(dashboard)/risks/[id]/edit-form.tsx
'use client'

import { useTransition, useState } from 'react'
import { updateRiskAction } from '@/actions/risks.actions'
import type { RiskStatus } from '@prisma/client'
import { RISK_STATUS_LABELS } from '@/lib/schemas/risk.schema'

type User = { id: string; name: string; role: string }

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Admin', SST_TECHNICIAN: 'Técnico SST', SUPERVISOR: 'Supervisor',
}

export function RiskEditForm({ riskId, currentStatus, currentResponsibleId, currentReviewDate, users }: {
  riskId:               string
  currentStatus:        RiskStatus
  currentResponsibleId: string
  currentReviewDate:    string
  users:                User[]
}) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess]        = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateRiskAction(riskId, formData)
      if (result?.error) setError(result.error)
      else setSuccess(true)
    })
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%', border: '1px solid var(--line)', borderRadius: '3px',
    padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '12px',
    color: 'var(--charcoal)', background: 'white', outline: 'none',
  }

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)',
    display: 'block', marginBottom: '6px',
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

      <div>
        <label style={labelStyle}>Status</label>
        <select name="status" defaultValue={currentStatus} style={fieldStyle}>
          {Object.entries(RISK_STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      <div>
        <label style={labelStyle}>Responsável</label>
        <select name="responsibleId" defaultValue={currentResponsibleId} style={fieldStyle}>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} · {ROLE_LABEL[u.role] ?? u.role}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label style={labelStyle}>Data de Revisão</label>
        <input name="reviewDate" type="date" defaultValue={currentReviewDate} style={fieldStyle} />
      </div>

      {error && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px 10px', borderRadius: '3px', border: '1px solid #D4896A' }}>
          {error}
        </span>
      )}
      {success && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#2A3A1A', background: '#C8D8B0', padding: '8px 10px', borderRadius: '3px' }}>
          ✓ Actualizado com sucesso
        </span>
      )}

      <button
        type="submit"
        disabled={isPending}
        style={{ padding: '10px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
      >
        {isPending ? 'A guardar...' : 'Guardar Alterações'}
      </button>

    </form>
  )
}