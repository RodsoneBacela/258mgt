// app/(dashboard)/incidents/new/form.tsx
'use client'

import { useTransition, useState } from 'react'
import Link from 'next/link'
import { createIncidentAction } from '@/actions/incidents.actions'

type User = { id: string; name: string; role: string }

const ROLE_LABEL: Record<string, string> = {
  ADMIN:          'Admin',
  SST_TECHNICIAN: 'Técnico SST',
  SUPERVISOR:     'Supervisor',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  border: '1px solid var(--line)',
  borderRadius: '3px',
  padding: '10px 12px',
  fontFamily: 'var(--font-mono)',
  fontSize: '13px',
  color: 'var(--charcoal)',
  background: 'white',
  outline: 'none',
}

function FormField({ label, required, children }: {
  label: string; required?: boolean; children: React.ReactNode
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <label style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>
        {label}
        {required && <span style={{ color: 'var(--rust)', marginLeft: '4px' }}>*</span>}
      </label>
      {children}
    </div>
  )
}

export function NewIncidentForm({ users }: { users: User[] }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await createIncidentAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        <FormField label="Título do Incidente" required>
          <input
            name="title"
            required
            maxLength={200}
            placeholder="Descreva brevemente o incidente"
            style={inputStyle}
          />
        </FormField>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Data e Hora da Ocorrência" required>
            <input name="occurredAt" type="datetime-local" required style={inputStyle} />
          </FormField>
          <FormField label="Local" required>
            <input name="location" required placeholder="Ex: Armazém A, Linha 3" style={inputStyle} />
          </FormField>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Tipo de Incidente" required>
            <select name="type" required style={inputStyle}>
              <option value="">Selecionar...</option>
              <option value="ACCIDENT">Acidente</option>
              <option value="NEAR_MISS">Quase Acidente</option>
              <option value="UNSAFE_ACT">Ato Inseguro</option>
              <option value="UNSAFE_CONDITION">Condição Insegura</option>
            </select>
          </FormField>
          <FormField label="Severidade" required>
            <select name="severity" required style={inputStyle}>
              <option value="">Selecionar...</option>
              <option value="FATAL">Fatal</option>
              <option value="SERIOUS">Grave</option>
              <option value="MODERATE">Moderado</option>
              <option value="MINOR">Leve</option>
            </select>
          </FormField>
        </div>

        <FormField label="Descrição Detalhada" required>
          <textarea
            name="description"
            required
            rows={4}
            placeholder="Descreva o que aconteceu, as circunstâncias e as pessoas envolvidas..."
            style={{ ...inputStyle, resize: 'vertical', minHeight: '100px' }}
          />
        </FormField>

        <FormField label="Ações Imediatas Tomadas">
          <textarea
            name="immediateActions"
            rows={3}
            placeholder="Que acções foram tomadas imediatamente após o incidente?"
            style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
          />
        </FormField>

        {/* Investigador — atribuição opcional na criação */}
        <FormField label="Investigador Responsável">
          <select name="investigatorId" style={inputStyle}>
            <option value="">Não atribuído (pode atribuir depois)</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} · {ROLE_LABEL[u.role] ?? u.role}
              </option>
            ))}
          </select>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
            Recomendado para incidentes GRAVE ou FATAL — ISO 45001 Cláusula 10.2
          </span>
        </FormField>

        {error && (
          <div style={{ background: '#FDF0EC', border: '1px solid #D4896A', borderRadius: '3px', padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--rust)' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--line)' }}>
          <button
            type="submit"
            disabled={isPending}
            style={{
              padding: '12px 32px',
              background: 'var(--bark)', color: 'var(--sand)',
              fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '1.5px',
              border: 'none', borderRadius: '3px',
              cursor: isPending ? 'not-allowed' : 'pointer',
              opacity: isPending ? 0.6 : 1,
            }}
          >
            {isPending ? 'A registar...' : 'Registar Incidente'}
          </button>
          <Link
            href="/incidents"
            style={{
              padding: '12px 24px',
              background: 'transparent', color: 'var(--iron)',
              fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '1.5px',
              border: '1px solid var(--line)', borderRadius: '3px',
              textDecoration: 'none', display: 'flex', alignItems: 'center',
            }}
          >
            Cancelar
          </Link>
        </div>

      </div>
    </form>
  )
}
