// app/(dashboard)/page.tsx
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/session'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, riskLevelBadge, incidentStatusBadge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import { AlertTriangle, ShieldAlert, XCircle, Wrench } from 'lucide-react'

async function getDashboardData(organizationId: string) {
  const [
    incidentCounts,
    riskCounts,
    ncrCounts,
    actionCounts,
    recentIncidents,
    overdueActions,
  ] = await Promise.all([
    prisma.incident.groupBy({ by: ['status'], where: { organizationId }, _count: true }),
    prisma.risk.groupBy({ by: ['riskLevel'], where: { organizationId }, _count: true }),
    prisma.nonConformity.count({ where: { organizationId, status: { in: ['OPEN', 'IN_TREATMENT'] } } }),
    prisma.correctiveAction.groupBy({ by: ['status'], where: { nonConformity: { organizationId } }, _count: true }),
    prisma.incident.findMany({
      where: { organizationId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, code: true, title: true, severity: true, status: true, occurredAt: true },
    }),
    prisma.correctiveAction.findMany({
      where: { nonConformity: { organizationId }, status: 'OVERDUE' },
      take: 5,
      orderBy: { dueDate: 'asc' },
      select: { id: true, code: true, description: true, dueDate: true, status: true },
    }),
  ])

  return { incidentCounts, riskCounts, ncrCounts, actionCounts, recentIncidents, overdueActions }
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  const data = await getDashboardData(user.organizationId)

  const totalIncidents = data.incidentCounts.reduce((s, i) => s + i._count, 0)
  const openIncidents  = data.incidentCounts.find(i => i.status === 'OPEN')?._count ?? 0
  const criticalRisks  = data.riskCounts.find(r => r.riskLevel === 'CRITICAL')?._count ?? 0
  const highRisks      = data.riskCounts.find(r => r.riskLevel === 'HIGH')?._count ?? 0
  const overdueCount   = data.actionCounts.find(a => a.status === 'OVERDUE')?._count ?? 0

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Page Header */}
      <div style={{ marginBottom: '40px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          color: 'var(--clay)',
          display: 'block',
          marginBottom: '8px',
        }}>
          ISO 45001 · Cláusula 9.1
        </span>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '32px',
          color: 'var(--bark)',
          lineHeight: 1.2,
          marginBottom: '6px',
        }}>
          Dashboard
        </h1>
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          color: 'var(--iron)',
        }}>
          Indicadores de Saúde e Segurança do Trabalho
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '40px',
      }}>
        <KpiCard
          label="Incidentes Abertos"
          value={openIncidents}
          total={totalIncidents}
          icon={<AlertTriangle size={16} />}
          alert={openIncidents > 0}
        />
        <KpiCard
          label="Riscos Críticos"
          value={criticalRisks + highRisks}
          sublabel={`${criticalRisks} críticos · ${highRisks} altos`}
          icon={<ShieldAlert size={16} />}
          alert={criticalRisks > 0}
        />
        <KpiCard
          label="Não Conformidades"
          value={data.ncrCounts}
          sublabel="Em aberto"
          icon={<XCircle size={16} />}
          alert={data.ncrCounts > 0}
        />
        <KpiCard
          label="Ações Atrasadas"
          value={overdueCount}
          sublabel="Requer atenção"
          icon={<Wrench size={16} />}
          alert={overdueCount > 0}
        />
      </div>

      {/* Cards secundários */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Últimos Incidentes */}
        <Card>
          <CardHeader>
            <CardTitle>Últimos Incidentes</CardTitle>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '2px' }}>
              Cláusula 10.2
            </span>
          </CardHeader>
          {data.recentIncidents.length === 0 ? (
            <EmptyState message="Nenhum incidente registado" />
          ) : (
            <div>
              {data.recentIncidents.map((inc, i) => {
                const statusInfo = incidentStatusBadge(inc.status)
                return (
                  <div key={inc.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 0',
                    borderBottom: i < data.recentIncidents.length - 1 ? '1px solid var(--line)' : 'none',
                    gap: '12px',
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--clay)' }}>
                        {inc.code}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--charcoal)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {inc.title}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
                        {formatDate(inc.occurredAt)}
                      </span>
                    </div>
                    <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* Distribuição de Riscos */}
        <Card>
          <CardHeader>
            <CardTitle>Distribuição de Riscos</CardTitle>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '2px' }}>
              Cláusula 6.1
            </span>
          </CardHeader>
          {data.riskCounts.length === 0 ? (
            <EmptyState message="Nenhum risco identificado" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {data.riskCounts
                .sort((a, b) => ['CRITICAL','HIGH','MEDIUM','LOW'].indexOf(a.riskLevel) - ['CRITICAL','HIGH','MEDIUM','LOW'].indexOf(b.riskLevel))
                .map((r) => {
                  const info  = riskLevelBadge(r.riskLevel)
                  const total = data.riskCounts.reduce((s, i) => s + i._count, 0)
                  const pct   = Math.round((r._count / total) * 100)
                  return (
                    <div key={r.riskLevel} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Badge variant={info.variant}>{info.label}</Badge>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--slate)' }}>
                          {r._count} <span style={{ color: 'var(--iron)' }}>({pct}%)</span>
                        </span>
                      </div>
                      <div style={{ height: '6px', background: 'var(--fog)', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--clay)', borderRadius: '9999px', transition: 'width 0.3s ease' }} />
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </Card>

      </div>
    </div>
  )
}

// ─── Sub-componentes ───

function KpiCard({ label, value, sublabel, total, icon, alert }: {
  label: string; value: number; sublabel?: string
  total?: number; icon: React.ReactNode; alert?: boolean
}) {
  return (
    <div style={{
      background: 'white',
      border: '1px solid var(--line)',
      borderRadius: '3px',
      padding: '20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
        <span style={{
          padding: '8px',
          borderRadius: '3px',
          background: alert ? '#FDF0EC' : 'var(--parchment)',
          color: alert ? 'var(--rust)' : 'var(--iron)',
          display: 'flex',
        }}>
          {icon}
        </span>
        {alert && value > 0 && (
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--rust)', display: 'block', marginTop: '4px' }} />
        )}
      </div>
      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '36px', color: 'var(--bark)', lineHeight: 1, marginBottom: '6px' }}>
        {value}
      </div>
      {total !== undefined && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', marginBottom: '4px' }}>
          de {total} total
        </div>
      )}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--slate)' }}>
        {label}
      </div>
      {sublabel && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', marginTop: '3px' }}>
          {sublabel}
        </div>
      )}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div style={{ padding: '32px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
      {message}
    </div>
  )
}