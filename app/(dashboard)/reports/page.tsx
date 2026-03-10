// app/(dashboard)/reports/page.tsx
import { getCurrentUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { ReportBuilder } from './builder'

export default async function ReportsPage() {
  const user = await getCurrentUser()
  const orgId = user.organizationId

  // Dados para os filtros
  const [incidentCount, riskCount, auditCount, ncrCount, users] = await Promise.all([
    prisma.incident.count({ where: { organizationId: orgId } }),
    prisma.risk.count({ where: { organizationId: orgId } }),
    prisma.audit.count({ where: { organizationId: orgId } }),
    prisma.nonConformity.count({ where: { organizationId: orgId } }),
    prisma.user.findMany({
      where:   { organizationId: orgId, isActive: true },
      select:  { id: true, name: true, role: true },
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1100px' }}>
      <div style={{ marginBottom: '40px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
          ISO 45001 · Cláusula 9.1
        </span>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
          Gerador de Relatórios
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
          Configure, filtre e exporte relatórios PDF personalizados
        </p>
      </div>

      <ReportBuilder
        counts={{ incidentCount, riskCount, auditCount, ncrCount }}
        users={users}
      />
    </div>
  )
}