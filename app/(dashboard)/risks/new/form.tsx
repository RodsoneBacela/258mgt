// app/(dashboard)/risks/new/form.tsx
'use client'

import { useTransition, useState } from 'react'
import Link from 'next/link'
import { createRiskAction } from '@/actions/risks.actions'
import { classifyRiskLevel, RISK_LEVEL_LABELS, PROBABILITY_LABELS, SEVERITY_LABELS } from '@/lib/services/risk.calculator'
import { HAZARD_TYPE_LABELS } from '@/lib/schemas/risk.schema'

type User = { id: string; name: string; role: string }

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Admin', SST_TECHNICIAN: 'Técnico SST', SUPERVISOR: 'Supervisor',
}

const LEVEL_COLORS = {
  LOW:      { bg: '#C8D8B0', color: '#2A3A1A' },
  MEDIUM:   { bg: '#E8D48C', color: '#3A2A00' },
  HIGH:     { bg: '#D4896A', color: '#3A1000' },
  CRITICAL: { bg: '#A85040', color: '#F5EFE4' },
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

export function NewRiskForm({ users }: { users: User[] }) {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)
  const [probability, setProbability] = useState<number>(1)
  const [severity, setSeverity]       = useState<number>(1)

  const score = probability * severity
  const level = classifyRiskLevel(score)
  const levelColors = LEVEL_COLORS[level]

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createRiskAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

        <FormField label="Descrição do Perigo / Risco" required>
          <textarea
            name="description"
            required
            rows={3}
            placeholder="Descreva o perigo identificado e o risco associado..."
            style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
          />
        </FormField>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Área" required>
            <input name="area" required placeholder="Ex: Armazém, Produção, Escritório" style={inputStyle} />
          </FormField>
          <FormField label="Processo">
            <input name="process" placeholder="Ex: Linha de montagem, Expedição" style={inputStyle} />
          </FormField>
        </div>

        <FormField label="Tipo de Perigo" required>
          <select name="hazardType" required style={inputStyle}>
            <option value="">Selecionar...</option>
            {Object.entries(HAZARD_TYPE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </FormField>

        {/* Matriz de risco — cálculo em tempo real */}
        <div style={{ background: 'var(--parchment)', border: '1px solid var(--line)', borderRadius: '3px', padding: '20px' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--bark)', marginBottom: '16px' }}>
            Avaliação de Risco · ISO 45001 Cláusula 6.1.2
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <FormField label="Probabilidade" required hint={PROBABILITY_LABELS[probability]}>
              <select
                name="probability"
                required
                value={probability}
                onChange={(e) => setProbability(Number(e.target.value))}
                style={inputStyle}
              >
                {[1, 2, 3, 4, 5].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Severidade" required hint={SEVERITY_LABELS[severity]}>
              <select
                name="severity"
                required
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                style={inputStyle}
              >
                {[1, 2, 3, 4, 5].map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </FormField>
          </div>

          {/* Resultado calculado */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', background: levelColors.bg, borderRadius: '3px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: levelColors.color, opacity: 0.7 }}>
                Score
              </span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', color: levelColors.color, lineHeight: 1 }}>
                {score}
              </span>
            </div>
            <div style={{ width: '1px', height: '40px', background: levelColors.color, opacity: 0.2 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: levelColors.color, opacity: 0.7 }}>
                Nível de Risco
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '18px', fontWeight: 700, color: levelColors.color }}>
                {RISK_LEVEL_LABELS[level]}
              </span>
            </div>
            <div style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: '10px', color: levelColors.color, opacity: 0.8, textAlign: 'right', maxWidth: '160px', lineHeight: 1.5 }}>
              {probability} × {severity} = {score}
            </div>
          </div>
        </div>

        <FormField label="Controlos Existentes">
          <textarea
            name="existingControls"
            rows={3}
            placeholder="Descreva os controlos já implementados para este risco..."
            style={{ ...inputStyle, resize: 'vertical', minHeight: '80px' }}
          />
        </FormField>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <FormField label="Responsável" required>
            <select name="responsibleId" required style={inputStyle}>
              <option value="">Selecionar...</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} · {ROLE_LABEL[u.role] ?? u.role}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Data de Revisão" required hint="Prazo para reavaliação do risco">
            <input name="reviewDate" type="date" required style={inputStyle} />
          </FormField>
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
            {isPending ? 'A registar...' : 'Registar Risco'}
          </button>
          <Link href="/risks" style={{ padding: '12px 24px', background: 'transparent', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Cancelar
          </Link>
        </div>

      </div>
    </form>
  )
}