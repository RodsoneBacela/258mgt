// app/(dashboard)/incidents/[id]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findIncidentById } from '@/lib/repositories/incident.repository'
import { Badge, incidentStatusBadge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { can } from '@/lib/permissions'
import { formatDateTime, formatDate } from '@/lib/utils'
import { ArrowLeft, XCircle } from 'lucide-react'
import {
  INCIDENT_TYPE_LABELS,
  INCIDENT_SEVERITY_LABELS,
} from '@/lib/schemas/incident.schema'
import { IncidentStatusForm } from './status-form'
import { findUsersForOrganization } from '@/lib/repositories/incident.repository'
import { EvidenceUpload } from '@/components/ui/evidence-upload'

export default async function IncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user    = await getCurrentUser()
  const [incident, users] = await Promise.all([
    findIncidentById(id, user.organizationId),
    findUsersForOrganization(user.organizationId),
  ])

  if (!incident) notFound()

  const canEdit   = can(user.role, 'update', 'incidents')
  const canDelete = can(user.role, 'delete', 'incidents')
  const statusInfo = incidentStatusBadge(incident.status)

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1000px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link
          href="/incidents"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}
        >
          <ArrowLeft size={11} /> Incidentes
        </Link>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
          <div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
              {incident.code} · ISO 45001 Cláusula 10.2
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '10px' }}>
              {incident.title}
            </h1>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                {INCIDENT_TYPE_LABELS[incident.type]}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>·</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color: 'var(--slate)' }}>
                {INCIDENT_SEVERITY_LABELS[incident.severity]}
              </span>
            </div>
          </div>
          {canEdit && (
            <Link
              href={`/incidents/${id}/edit`}
              style={{ padding: '10px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', textDecoration: 'none', borderRadius: '3px' }}
            >
              Editar
            </Link>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>

        {/* Coluna principal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          <Card>
            <CardHeader><CardTitle>Detalhes da Ocorrência</CardTitle></CardHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <DetailItem label="Data e Hora" value={formatDateTime(incident.occurredAt)} />
              <DetailItem label="Local" value={incident.location} />
              <DetailItem label="Reportado por" value={incident.reportedBy.name} />
              <DetailItem label="Registado em" value={formatDate(incident.createdAt)} />
            </div>
            <DetailItem label="Descrição" value={incident.description} />
          </Card>

          <Card>
            <CardHeader><CardTitle>Evidências</CardTitle></CardHeader>
            <EvidenceUpload
              entityId={incident.id}
              entity="incident"
              folder="incidents"
              evidences={incident.evidences.map(e => ({
                ...e,
                createdAt: e.createdAt.toISOString(),
              }))}
              readOnly={!canEdit}
            />
          </Card>

          {incident.immediateActions && (
            <Card>
              <CardHeader><CardTitle>Ações Imediatas</CardTitle></CardHeader>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--slate)', lineHeight: 1.7 }}>
                {incident.immediateActions}
              </p>
            </Card>
          )}

          {incident.rootCause && (
            <Card>
              <CardHeader><CardTitle>Causa Raiz</CardTitle></CardHeader>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--slate)', lineHeight: 1.7 }}>
                {incident.rootCause}
              </p>
            </Card>
          )}

          {/* Não Conformidades geradas */}
          {incident.nonConformities.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Não Conformidades Geradas</CardTitle>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '2px' }}>
                  {incident.nonConformities.length} NC{incident.nonConformities.length !== 1 ? 's' : ''}
                </span>
              </CardHeader>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {incident.nonConformities.map((nc) => (
                  <Link
                    key={nc.id}
                    href={`/non-conformities/${nc.id}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--parchment)', borderRadius: '3px', textDecoration: 'none', border: '1px solid var(--line)' }}
                  >
                    <XCircle size={14} style={{ color: 'var(--rust)', flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--clay)', display: 'block' }}>{nc.code}</span>
                      <span style={{ fontSize: '12px', color: 'var(--charcoal)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{nc.description}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Coluna lateral */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {canEdit && (
            <Card padding="sm">
              <CardHeader><CardTitle>Actualizar Status</CardTitle></CardHeader>
              <IncidentStatusForm
                incidentId={id}
                currentStatus={incident.status}
                currentRootCause={incident.rootCause ?? ''}
                currentInvestigatorId={incident.investigatorId ?? ''}
                users={users}
              />
            </Card>
          )}

          <Card padding="sm">
            <CardHeader><CardTitle>Informação</CardTitle></CardHeader>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <DetailItem label="Investigador" value={incident.investigator?.name ?? '—'} small />
              <DetailItem label="NCs associadas" value={String(incident.nonConformities.length)} small />
              <DetailItem label="Última actualização" value={formatDate(incident.updatedAt)} small />
            </div>
          </Card>
        </div>

      </div>
    </div>
  )
}

function DetailItem({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>
        {label}
      </span>
      <span style={{ fontFamily: small ? 'var(--font-mono)' : undefined, fontSize: small ? '12px' : '13px', color: 'var(--slate)', lineHeight: 1.6 }}>
        {value}
      </span>
    </div>
  )
}