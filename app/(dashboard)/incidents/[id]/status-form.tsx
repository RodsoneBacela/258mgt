// app/(dashboard)/incidents/[id]/status-form.tsx
'use client'

import { useTransition, useState } from 'react'
import { updateIncidentAction } from '@/actions/incidents.actions'
import type { IncidentStatus } from '@prisma/client'

type User = { id: string; name: string; role: string }

export function IncidentStatusForm({
  incidentId,
  currentStatus,
  currentRootCause,
  currentInvestigatorId,
  users,
}: {
  incidentId:            string
  currentStatus:         IncidentStatus
  currentRootCause:      string
  currentInvestigatorId: string
  users:                 User[]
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
      const result = await updateIncidentAction(incidentId, formData)
      if (result?.error) setError(result.error)
      else setSuccess(true)
    })
  }

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)',
    display: 'block', marginBottom: '6px',
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%', border: '1px solid var(--line)', borderRadius: '3px',
    padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '12px',
    color: 'var(--charcoal)', background: 'white', outline: 'none',
  }

  const ROLE_LABEL: Record<string, string> = {
    ADMIN:          'Admin',
    SST_TECHNICIAN: 'Técnico SST',
    SUPERVISOR:     'Supervisor',
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

      {/* Status */}
      <div>
        <label style={labelStyle}>Status</label>
        <select name="status" defaultValue={currentStatus} style={fieldStyle}>
          <option value="OPEN">Aberto</option>
          <option value="INVESTIGATING">Investigando</option>
          <option value="CLOSED">Fechado</option>
        </select>
      </div>

      {/* Investigador */}
      <div>
        <label style={labelStyle}>
          Investigador
          <span style={{ color: 'var(--iron)', fontWeight: 400, marginLeft: '4px' }}>(opcional)</span>
        </label>
        <select name="investigatorId" defaultValue={currentInvestigatorId} style={fieldStyle}>
          <option value="">Não atribuído</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} · {ROLE_LABEL[u.role] ?? u.role}
            </option>
          ))}
        </select>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', marginTop: '4px', display: 'block' }}>
          Atribuir ao mudar status para Investigando
        </span>
      </div>

      {/* Causa Raiz */}
      <div>
        <label style={labelStyle}>
          Causa Raiz
          <span style={{ color: 'var(--iron)', fontWeight: 400, marginLeft: '4px' }}>(preencher ao fechar)</span>
        </label>
        <textarea
          name="rootCause"
          defaultValue={currentRootCause}
          rows={3}
          placeholder="Análise da causa raiz do incidente..."
          style={{ ...fieldStyle, resize: 'vertical' }}
        />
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
        style={{
          padding: '10px', background: 'var(--bark)', color: 'var(--sand)',
          fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '1.5px',
          border: 'none', borderRadius: '3px',
          cursor: isPending ? 'not-allowed' : 'pointer',
          opacity: isPending ? 0.6 : 1,
        }}
      >
        {isPending ? 'A guardar...' : 'Guardar Alterações'}
      </button>

    </form>
  )
}