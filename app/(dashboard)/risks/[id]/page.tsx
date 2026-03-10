// app/(dashboard)/risks/[id]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findRiskById } from '@/lib/repositories/risk.repository'
import { findUsersForOrganization } from '@/lib/repositories/incident.repository'
import { Badge, riskLevelBadge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { can } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import { ArrowLeft } from 'lucide-react'
import { HAZARD_TYPE_LABELS, RISK_STATUS_LABELS } from '@/lib/schemas/risk.schema'
import { RISK_LEVEL_LABELS, PROBABILITY_LABELS, SEVERITY_LABELS } from '@/lib/services/risk.calculator'
import { RiskEditForm } from './edit-form'
import { EvidenceUpload } from '@/components/ui/evidence-upload'

export default async function RiskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user   = await getCurrentUser()

  const [risk, users] = await Promise.all([
    findRiskById(id, user.organizationId),
    findUsersForOrganization(user.organizationId),
  ])

  if (!risk) notFound()

  const canEdit    = can(user.role, 'update', 'risks')
  const levelInfo  = riskLevelBadge(risk.riskLevel)

  const LEVEL_COLORS = {
    LOW:      { bg: '#C8D8B0', color: '#2A3A1A' },
    MEDIUM:   { bg: '#E8D48C', color: '#3A2A00' },
    HIGH:     { bg: '#D4896A', color: '#3A1000' },
    CRITICAL: { bg: '#A85040', color: '#F5EFE4' },
  }
  const levelColors = LEVEL_COLORS[risk.riskLevel]

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1000px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link href="/risks" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
          <ArrowLeft size={11} /> Riscos
        </Link>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
          <div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
              {risk.code} · ISO 45001 Cláusula 6.1
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', color: 'var(--bark)', lineHeight: 1.3, marginBottom: '10px', maxWidth: '600px' }}>
              {risk.description}
            </h1>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <Badge variant={levelInfo.variant}>{levelInfo.label}</Badge>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                {HAZARD_TYPE_LABELS[risk.hazardType]}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>·</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--slate)' }}>
                {RISK_STATUS_LABELS[risk.status]}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>

        {/* Coluna principal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Score visual */}
          <div style={{ background: levelColors.bg, borderRadius: '3px', padding: '24px', display: 'flex', alignItems: 'center', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: levelColors.color, opacity: 0.7 }}>Score de Risco</span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '48px', color: levelColors.color, lineHeight: 1 }}>{risk.riskScore}</span>
            </div>
            <div style={{ width: '1px', height: '50px', background: levelColors.color, opacity: 0.2 }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: levelColors.color, opacity: 0.7, display: 'block' }}>PROBABILIDADE</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: levelColors.color }}>{risk.probability} — {PROBABILITY_LABELS[risk.probability]?.split('— ')[1]}</span>
              </div>
              <div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: levelColors.color, opacity: 0.7, display: 'block' }}>SEVERIDADE</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: levelColors.color }}>{risk.severity} — {SEVERITY_LABELS[risk.severity]?.split('— ')[1]}</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: levelColors.color, opacity: 0.7, display: 'block' }}>NÍVEL</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: levelColors.color }}>{RISK_LEVEL_LABELS[risk.riskLevel]}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: levelColors.color, opacity: 0.7, display: 'block' }}>{risk.probability} × {risk.severity} = {risk.riskScore}</span>
            </div>
          </div>

          <Card>
            <CardHeader><CardTitle>Detalhes do Risco</CardTitle></CardHeader>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
              <DetailItem label="Área" value={risk.area} />
              <DetailItem label="Processo" value={risk.process ?? '—'} />
              <DetailItem label="Tipo de Perigo" value={HAZARD_TYPE_LABELS[risk.hazardType]} />
              <DetailItem label="Responsável" value={risk.responsible.name} />
              <DetailItem label="Data de Revisão" value={formatDate(risk.reviewDate)} />
              <DetailItem label="Registado em" value={formatDate(risk.createdAt)} />
            </div>
            {risk.existingControls && (
              <DetailItem label="Controlos Existentes" value={risk.existingControls} />
            )}
          </Card>
          <Card>
            <CardHeader><CardTitle>Evidências</CardTitle></CardHeader>
            <EvidenceUpload
              entityId={risk.id}
              entity="risk"
              folder="risks"
              evidences={risk.evidences.map(e => ({
                ...e,
                createdAt: e.createdAt.toISOString(),
              }))}
              readOnly={!canEdit}
            />
          </Card>

        </div>

        {/* Coluna lateral */}
        {canEdit && (
          <div>
            <Card padding="sm">
              <CardHeader><CardTitle>Actualizar Risco</CardTitle></CardHeader>
              <RiskEditForm
                riskId={id}
                currentStatus={risk.status}
                currentResponsibleId={risk.responsibleId}
                currentReviewDate={risk.reviewDate.toISOString().split('T')[0]}
                users={users}
              />
            </Card>
          </div>
        )}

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