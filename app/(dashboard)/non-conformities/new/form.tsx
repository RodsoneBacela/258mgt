// app/(dashboard)/non-conformities/new/form.tsx
'use client'

import { useTransition, useState } from 'react'
import Link from 'next/link'
import { createNcrAction } from '@/actions/ncr.actions'
import { NCR_SEVERITY_LABELS } from '@/lib/schemas/ncr.schema'
import { ISO_45001_CLAUSES } from '@/prisma/iso-clauses'

type User = { id: string; name: string; role: string }

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Admin', SST_TECHNICIAN: 'Técnico SST', SUPERVISOR: 'Supervisor',
}

const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--line)', borderRadius: '3px',
  padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '13px',
  color: 'var(--charcoal)', background: 'white', outline: 'none',
}

function FormField({ label, required, hint, children }: {
  label: string; required?: boolean; hint?: string; children: React.ReactNode
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>
        {label}{required && <span style={{ color: 'var(--rust)', marginLeft: '4px' }}>*</span>}
      </label>
      {children}
      {hint && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>{hint}</span>}
    </div>
  )
}

export function NewNcrForm({ users }: { users: User[] }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createNcrAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        <FormField label="Descrição da Não Conformidade" required>
          <textarea
            name="description"
            required
            rows={4}
            placeholder="Descreva detalhadamente a não conformidade identificada..."
            style={{ ...inputStyle, resize: 'vertical', minHeight: '100px' }}
          />
        </FormField>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Cláusula ISO 45001" required hint="Cláusula da norma relacionada">
            <select name="isoClause" required style={inputStyle}>
              <option value="">Selecionar...</option>
              {ISO_45001_CLAUSES.map((c) => (
                <option key={c.clause} value={c.clause}>
                  {c.clause}
                </option>
              ))}
              <option value="Outro">Outro</option>
            </select>
          </FormField>
          <FormField label="Severidade" required>
            <select name="severity" required style={inputStyle}>
              <option value="">Selecionar...</option>
              {Object.entries(NCR_SEVERITY_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </FormField>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Responsável pelo Tratamento" required>
            <select name="responsibleId" required style={inputStyle}>
              <option value="">Selecionar...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} · {ROLE_LABEL[u.role] ?? u.role}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Prazo de Resolução" required hint="Data limite para tratamento">
            <input name="dueDate" type="date" required style={inputStyle} />
          </FormField>
        </div>

        {/* Aviso de origem */}
        <div style={{ background: 'var(--parchment)', border: '1px solid var(--line)', borderRadius: '3px', padding: '12px 16px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--clay)', fontWeight: 700, flexShrink: 0 }}>ℹ</span>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', lineHeight: 1.6 }}>
            Esta NC será criada sem ligação a auditoria ou incidente. Para rastreabilidade completa ISO 45001, recomenda-se associar sempre a uma origem. NCs de auditorias e incidentes são geradas automaticamente pelo sistema.
          </p>
        </div>

        {error && (
          <div style={{ background: '#FDF0EC', border: '1px solid #D4896A', borderRadius: '3px', padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--rust)' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--line)' }}>
          <button
            type="submit"
            disabled={isPending}
            style={{ padding: '12px 32px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
          >
            {isPending ? 'A registar...' : 'Registar NC'}
          </button>
          <Link
            href="/non-conformities"
            style={{ padding: '12px 24px', background: 'transparent', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}
          >
            Cancelar
          </Link>
        </div>

      </div>
    </form>
  )
}