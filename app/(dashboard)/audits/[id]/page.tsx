// app/(dashboard)/audits/[id]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAuditById, getAuditProgress } from '@/lib/repositories/audit.repository'
import { can } from '@/lib/permissions'
import { formatDate, formatDateTime } from '@/lib/utils'
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, MinusCircle } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { AUDIT_STATUS_LABELS, AUDIT_ITEM_RESULT_LABELS, AUDIT_ITEM_RESULT_COLORS } from '@/lib/schemas/audit.schema'
import { AuditChecklistForm, AuditActionsPanel } from './checklist-form'

export default async function AuditDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user   = await getCurrentUser()

  const [audit, progress] = await Promise.all([
    findAuditById(id, user.organizationId),
    getAuditProgress(id),
  ])

  if (!audit) notFound()

  const canEdit   = can(user.role, 'update', 'audits')
  const isEditable = audit.status === 'IN_PROGRESS' && canEdit
  const progressPct = progress.total > 0 ? Math.round((progress.answered / progress.total) * 100) : 0

  const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
    PLANNED:     { bg: '#E8DCC8', color: '#5C4A32' },
    IN_PROGRESS: { bg: '#E8D48C', color: '#3A2A00' },
    COMPLETED:   { bg: '#C8D8B0', color: '#2A3A1A' },
    CANCELLED:   { bg: '#D4CFC8', color: '#3D3830' },
  }
  const statusStyle = STATUS_COLORS[audit.status] ?? STATUS_COLORS.PLANNED

  const RESULT_ICONS = {
    CONFORM:        <CheckCircle  size={14} style={{ color: '#2A3A1A' }} />,
    NON_CONFORM:    <XCircle      size={14} style={{ color: '#F5EFE4' }} />,
    OBSERVATION:    <AlertCircle  size={14} style={{ color: '#3A2A00' }} />,
    NOT_APPLICABLE: <MinusCircle  size={14} style={{ color: '#3D3830' }} />,
  }

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1100px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link href="/audits" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
          <ArrowLeft size={11} /> Auditorias
        </Link>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
          <div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
              {audit.code} · ISO 45001 Cláusula 9.2
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', color: 'var(--bark)', lineHeight: 1.3, marginBottom: '10px' }}>
              {audit.title}
            </h1>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <span style={{ padding: '4px 10px', background: statusStyle.bg, color: statusStyle.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', borderRadius: '2px' }}>
                {AUDIT_STATUS_LABELS[audit.status]}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                Auditor: {audit.auditor.name}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>·</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                {formatDate(audit.scheduledAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progresso */}
      <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '20px 24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--bark)' }}>
            Progresso do Checklist
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--slate)' }}>
            {progress.answered}/{progress.total} itens avaliados
          </span>
        </div>
        <div style={{ height: '8px', background: 'var(--fog)', borderRadius: '9999px', overflow: 'hidden', marginBottom: '16px' }}>
          <div style={{ height: '100%', width: `${progressPct}%`, background: 'var(--bark)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
          {[
            { label: 'Conformes',      value: progress.conform,      bg: '#C8D8B0', color: '#2A3A1A' },
            { label: 'Não Conformes',  value: progress.nonConform,   bg: '#A85040', color: '#F5EFE4' },
            { label: 'Observações',    value: progress.observations, bg: '#E8D48C', color: '#3A2A00' },
            { label: 'Por avaliar',    value: progress.total - progress.answered, bg: '#D4CFC8', color: '#3D3830' },
          ].map(({ label, value, bg, color }) => (
            <div key={label} style={{ background: bg, borderRadius: '3px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color }}>{label}</span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color, lineHeight: 1 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '24px' }}>

        {/* Checklist */}
        <div>
          <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ background: 'var(--slate)', padding: '12px 20px', display: 'grid', gridTemplateColumns: '80px 1fr 140px', gap: '16px' }}>
              {['Cláusula', 'Questão', 'Resultado'].map(h => (
                <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>{h}</span>
              ))}
            </div>

            {audit.items.map((item, i) => {
              const resultColors = AUDIT_ITEM_RESULT_COLORS[item.result]
              return (
                <div
                  key={item.id}
                  style={{
                    borderBottom: i < audit.items.length - 1 ? '1px solid var(--line)' : 'none',
                    borderLeft: `3px solid ${resultColors.bg}`,
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 140px', gap: '16px', padding: '14px 20px', alignItems: 'start' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, color: 'var(--clay)' }}>
                      {item.isoClause}
                    </span>
                    <div>
                      <p style={{ fontSize: '12px', color: 'var(--charcoal)', lineHeight: 1.6, marginBottom: item.evidence || item.notes ? '8px' : 0 }}>
                        {item.question}
                      </p>
                      {item.evidence && (
                        <div style={{ marginTop: '6px' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>Evidência: </span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--slate)' }}>{item.evidence}</span>
                        </div>
                      )}
                      {item.notes && (
                        <div style={{ marginTop: '4px' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>Notas: </span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--slate)' }}>{item.notes}</span>
                        </div>
                      )}
                    </div>
                    <div style={{ padding: '4px 10px', background: resultColors.bg, color: resultColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px', display: 'flex', alignItems: 'center', gap: '6px', alignSelf: 'start' }}>
                      {RESULT_ICONS[item.result]}
                      {AUDIT_ITEM_RESULT_LABELS[item.result]}
                    </div>
                  </div>

                  {/* Form de edição inline se auditoria em curso */}
                  {isEditable && (
                    <AuditChecklistForm
                        itemId={item.id}
                        auditId={audit.id}
                        auditStatus={audit.status}          // ← novo
                        currentResult={item.result}
                        currentEvidence={item.evidence ?? ''}
                        currentNotes={item.notes ?? ''}
                        evidences={item.evidences.map((e: any) => ({   // ← novo
                            ...e,
                            createdAt: e.createdAt.toISOString(),
                        }))}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Painel lateral */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Acções */}
          {canEdit && (
            <Card padding="sm">
              <CardHeader><CardTitle>Acções</CardTitle></CardHeader>
              <AuditActionsPanel
                auditId={id}
                status={audit.status}
                progressPct={progressPct}
                nonConformCount={progress.nonConform}
              />
            </Card>
          )}

          {/* NCs geradas */}
          {audit.nonConformities.length > 0 && (
            <Card padding="sm">
              <CardHeader>
                <CardTitle>NCs Geradas</CardTitle>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--rust)' }}>
                  {audit.nonConformities.length}
                </span>
              </CardHeader>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {audit.nonConformities.map(nc => (
                  <Link
                    key={nc.id}
                    href={`/non-conformities/${nc.id}`}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--parchment)', borderRadius: '2px', textDecoration: 'none', border: '1px solid var(--line)' }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--clay)' }}>{nc.code}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>{nc.status}</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {/* Info */}
          <Card padding="sm">
            <CardHeader><CardTitle>Informação</CardTitle></CardHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Âmbito',      value: audit.scope },
                { label: 'Planeada',    value: formatDate(audit.scheduledAt) },
                { label: 'Iniciada',    value: audit.conductedAt ? formatDateTime(audit.conductedAt) : '—' },
                { label: 'Cláusulas',   value: `${audit.items.length} avaliadas` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>{label}</span>
                  <span style={{ fontSize: '12px', color: 'var(--slate)', lineHeight: 1.5 }}>{value}</span>
                </div>
              ))}
            </div>
          </Card>

        </div>
      </div>
    </div>
  )
}

// ─── Painel de acções — Client Component separado ───
// Importado do ficheiro abaixo
