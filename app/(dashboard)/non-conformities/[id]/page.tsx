// app/(dashboard)/non-conformities/[id]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findNcrById } from '@/lib/repositories/ncr.repository'
import { findUsersForOrganization } from '@/lib/repositories/incident.repository'
import { can } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import { ArrowLeft, Plus } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import {
  NCR_STATUS_LABELS,
  NCR_SEVERITY_LABELS,
  NCR_STATUS_COLORS,
  NCR_SEVERITY_COLORS,
} from '@/lib/schemas/ncr.schema'
import {
  ACTION_TYPE_LABELS,
  ACTION_STATUS_LABELS,
  ACTION_STATUS_COLORS,
  ACTION_EFFECTIVENESS_LABELS,
} from '@/lib/schemas/corrective-action.schema'
import { NcrSidePanel, NewActionForm, ActionUpdateForm } from './action-form'
import { EvidenceUpload } from '@/components/ui/evidence-upload'

export default async function NcrDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user   = await getCurrentUser()

  const [ncr, users] = await Promise.all([
    findNcrById(id, user.organizationId),
    findUsersForOrganization(user.organizationId),
  ])

  if (!ncr) notFound()

  const canEdit   = can(user.role, 'update', 'non-conformities')
  const canCreate = can(user.role, 'create', 'corrective-actions')

  const statusColors   = NCR_STATUS_COLORS[ncr.status]
  const severityColors = NCR_SEVERITY_COLORS[ncr.severity]
  const isOverdue      = new Date(ncr.dueDate) < new Date() && ncr.status !== 'CLOSED'

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1100px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link href="/non-conformities" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
          <ArrowLeft size={11} /> Não Conformidades
        </Link>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ flex: 1, marginRight: '24px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
              {ncr.code} · ISO 45001 Cláusula {ncr.isoClause}
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--bark)', lineHeight: 1.4, marginBottom: '12px' }}>
              {ncr.description}
            </h1>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ padding: '4px 10px', background: statusColors.bg, color: statusColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', borderRadius: '2px' }}>
                {NCR_STATUS_LABELS[ncr.status]}
              </span>
              <span style={{ padding: '4px 10px', background: severityColors.bg, color: severityColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', borderRadius: '2px' }}>
                {NCR_SEVERITY_LABELS[ncr.severity]}
              </span>
              {isOverdue && (
                <span style={{ padding: '4px 10px', background: 'var(--rust)', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', borderRadius: '2px' }}>
                  Prazo Excedido
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>

        {/* Coluna principal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Origem */}
          <Card>
            <CardHeader><CardTitle>Origem da Não Conformidade</CardTitle></CardHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <DetailItem label="Cláusula ISO" value={ncr.isoClause} />
              <DetailItem label="Responsável" value={ncr.responsible.name} />
              <DetailItem label="Prazo" value={formatDate(ncr.dueDate)} />
              <DetailItem label="Registada em" value={formatDate(ncr.createdAt)} />
              {ncr.audit && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)', display: 'block', marginBottom: '4px' }}>Auditoria de Origem</span>
                  <Link href={`/audits/${ncr.audit.id}`} style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--clay)', textDecoration: 'none' }}>
                    {ncr.audit.code} — {ncr.audit.title}
                  </Link>
                </div>
              )}
              {ncr.incident && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)', display: 'block', marginBottom: '4px' }}>Incidente de Origem</span>
                  <Link href={`/incidents/${ncr.incident.id}`} style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--clay)', textDecoration: 'none' }}>
                    {ncr.incident.code} — {ncr.incident.title}
                  </Link>
                </div>
              )}
              {ncr.auditItem && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)', display: 'block', marginBottom: '4px' }}>Questão da Auditoria</span>
                  <p style={{ fontSize: '12px', color: 'var(--slate)', lineHeight: 1.6 }}>{ncr.auditItem.question}</p>
                </div>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Evidências</CardTitle></CardHeader>
            <EvidenceUpload
                entityId={ncr.id}
                entity="nonConformity"
                folder="non-conformities"
                evidences={ncr.evidences.map(e => ({
                ...e,
                createdAt: e.createdAt.toISOString(),
                }))}
                readOnly={ncr.status === 'CLOSED'}
            />
            </Card>

          {/* Ações Corretivas */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Corretivas</CardTitle>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '2px' }}>
                {ncr.correctiveActions.length} ação{ncr.correctiveActions.length !== 1 ? 'ões' : ''}
              </span>
            </CardHeader>

            {ncr.correctiveActions.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
                Nenhuma acção corretiva criada
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                {ncr.correctiveActions.map((ac) => {
                  const acStatus = ACTION_STATUS_COLORS[ac.status]
                  return (
                    <div
                      key={ac.id}
                      style={{ border: '1px solid var(--line)', borderRadius: '3px', borderLeft: `3px solid ${acStatus.bg}`, overflow: 'hidden' }}
                    >
                      <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--clay)', fontWeight: 600 }}>{ac.code}</span>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>·</span>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase' }}>{ACTION_TYPE_LABELS[ac.type]}</span>
                          </div>
                          <p style={{ fontSize: '12px', color: 'var(--charcoal)', lineHeight: 1.6, marginBottom: '8px' }}>{ac.description}</p>
                          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                              Responsável: <strong style={{ color: 'var(--slate)' }}>{ac.responsible.name}</strong>
                            </span>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                              Prazo: <strong style={{ color: new Date(ac.dueDate) < new Date() && ac.status !== 'COMPLETED' && ac.status !== 'VERIFIED' ? 'var(--rust)' : 'var(--slate)' }}>{formatDate(ac.dueDate)}</strong>
                            </span>
                            {ac.effectiveness && (
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                                Eficácia: <strong style={{ color: 'var(--slate)' }}>{ACTION_EFFECTIVENESS_LABELS[ac.effectiveness]}</strong>
                              </span>
                            )}
                          </div>
                          {ac.evidence && (
                            <div style={{ marginTop: '8px', padding: '8px 10px', background: 'var(--parchment)', borderRadius: '2px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--slate)' }}>
                              Evidência: {ac.evidence}
                            </div>
                          )}
                        </div>
                        <div style={{ padding: '4px 10px', background: acStatus.bg, color: acStatus.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px', flexShrink: 0 }}>
                          {ACTION_STATUS_LABELS[ac.status]}
                        </div>
                      </div>

                      {/* Form de update inline */}
                      {can(user.role, 'update', 'corrective-actions') && ac.status !== 'VERIFIED' && (
                        <ActionUpdateForm
                            actionId={ac.id}
                            ncrId={id}
                            currentStatus={ac.status}
                            currentEvidence={ac.evidence ?? ''}
                            currentEffectiveness={ac.effectiveness ?? ''}
                            evidences={ac.evidences.map(e => ({
                                ...e,
                                createdAt: e.createdAt.toISOString(),
                            }))}
                            />
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {/* Formulário de nova AC */}
            {canCreate && ncr.status !== 'CLOSED' && (
              <div style={{ borderTop: '1px solid var(--line)', paddingTop: '16px' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--bark)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Plus size={12} /> Nova Ação Corretiva
                </div>
                <NewActionForm ncrId={id} users={users} />
              </div>
            )}
          </Card>

        </div>

        {/* Painel lateral */}
        <div>
          {canEdit && ncr.status !== 'CLOSED' && (
            <Card padding="sm">
              <CardHeader><CardTitle>Actualizar NC</CardTitle></CardHeader>
              <NcrSidePanel
                ncrId={id}
                currentStatus={ncr.status}
                currentResponsibleId={ncr.responsibleId}
                currentDueDate={ncr.dueDate.toISOString().split('T')[0]}
                users={users}
              />
            </Card>
          )}
        </div>

      </div>
    </div>
  )
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>{label}</span>
      <span style={{ fontSize: '13px', color: 'var(--slate)', lineHeight: 1.6 }}>{value}</span>
    </div>
  )
}

// Import do form — definido abaixo
