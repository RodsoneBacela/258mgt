// app/(dashboard)/audits/new/form.tsx
'use client'

import { useTransition, useState } from 'react'
import Link from 'next/link'
import { createAuditAction } from '@/actions/audits.actions'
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

export function NewAuditForm({ users }: { users: User[] }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)
  const [selectedClauses, setSelectedClauses] = useState<string[]>([])

  function toggleClause(clause: string) {
    setSelectedClauses(prev =>
      prev.includes(clause) ? prev.filter(c => c !== clause) : [...prev, clause]
    )
  }

  function selectAll() {
    setSelectedClauses(ISO_45001_CLAUSES.map(c => c.clause))
  }

  function clearAll() {
    setSelectedClauses([])
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    // Adiciona as cláusulas seleccionadas ao formData
    selectedClauses.forEach(c => formData.append('clauses', c))
    startTransition(async () => {
      const result = await createAuditAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        <FormField label="Título da Auditoria" required>
          <input name="title" required maxLength={200} placeholder="Ex: Auditoria Interna SGS&ST Q1 2025" style={inputStyle} />
        </FormField>

        <FormField label="Âmbito" required hint="Descreva o que está incluído no âmbito desta auditoria">
          <textarea name="scope" required rows={3} placeholder="Ex: Processos de produção, armazém e logística da unidade de Lisboa" style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }} />
        </FormField>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Data Planeada" required>
            <input name="scheduledAt" type="datetime-local" required style={inputStyle} />
          </FormField>
          <FormField label="Auditor Responsável" required>
            <select name="auditorId" required style={inputStyle}>
              <option value="">Selecionar...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} · {ROLE_LABEL[u.role] ?? u.role}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        {/* Selecção de Cláusulas ISO */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>
                Cláusulas ISO 45001 a Auditar <span style={{ color: 'var(--rust)' }}>*</span>
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', marginTop: '3px' }}>
                {selectedClauses.length} de {ISO_45001_CLAUSES.length} cláusulas seleccionadas
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={selectAll} style={{ padding: '5px 12px', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', background: 'var(--bark)', color: 'var(--sand)', border: 'none', borderRadius: '2px', cursor: 'pointer' }}>
                Todas
              </button>
              <button type="button" onClick={clearAll} style={{ padding: '5px 12px', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', background: 'transparent', color: 'var(--iron)', border: '1px solid var(--line)', borderRadius: '2px', cursor: 'pointer' }}>
                Limpar
              </button>
            </div>
          </div>

          <div style={{ border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden', maxHeight: '360px', overflowY: 'auto' }}>
            {ISO_45001_CLAUSES.map((c, i) => {
              const isSelected = selectedClauses.includes(c.clause)
              return (
                <div
                  key={c.clause}
                  onClick={() => toggleClause(c.clause)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: '12px',
                    padding: '12px 16px', cursor: 'pointer',
                    background: isSelected ? '#F5EFE4' : 'white',
                    borderBottom: i < ISO_45001_CLAUSES.length - 1 ? '1px solid var(--line)' : 'none',
                    borderLeft: isSelected ? '3px solid var(--clay)' : '3px solid transparent',
                    transition: 'all 0.1s',
                  }}
                >
                  {/* Checkbox visual */}
                  <div style={{
                    width: '16px', height: '16px', borderRadius: '2px', flexShrink: 0, marginTop: '2px',
                    border: isSelected ? 'none' : '1px solid var(--fog)',
                    background: isSelected ? 'var(--bark)' : 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {isSelected && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4L3.5 6.5L9 1" stroke="#E8DCC8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color: 'var(--clay)' }}>
                        {c.clause}
                      </span>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--slate)', lineHeight: 1.5 }}>
                      {c.question}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {error && (
          <div style={{ background: '#FDF0EC', border: '1px solid #D4896A', borderRadius: '3px', padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--rust)' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--line)' }}>
          <button
            type="submit"
            disabled={isPending || selectedClauses.length === 0}
            style={{ padding: '12px 32px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: (isPending || selectedClauses.length === 0) ? 'not-allowed' : 'pointer', opacity: (isPending || selectedClauses.length === 0) ? 0.6 : 1 }}
          >
            {isPending ? 'A criar...' : 'Criar Auditoria'}
          </button>
          <Link href="/audits" style={{ padding: '12px 24px', background: 'transparent', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Cancelar
          </Link>
        </div>

      </div>
    </form>
  )
}