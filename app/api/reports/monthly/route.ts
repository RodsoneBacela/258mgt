// app/api/reports/monthly/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import type { ReactElement } from 'react'
import type { DocumentProps } from '@react-pdf/renderer'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { MonthlyDashboard } from '@/lib/pdf/templates/monthly-dashboard'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const orgId = session.user.organizationId
  const org   = await prisma.organization.findFirst({ where: { id: orgId } })
  if (!org) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  const now       = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const [incidents, risks, audits, ncrs, actions, recentIncidents, openNcrs] = await Promise.all([
    prisma.incident.aggregate({ where: { organizationId: orgId }, _count: { _all: true } }),
    prisma.risk.groupBy({ by: ['riskLevel'], where: { organizationId: orgId }, _count: { _all: true } }),
    prisma.audit.findMany({ where: { organizationId: orgId, status: 'COMPLETED' }, include: { items: true } }),
    prisma.nonConformity.groupBy({ by: ['status'], where: { organizationId: orgId }, _count: { _all: true } }),
    prisma.correctiveAction.groupBy({ by: ['status'], where: { nonConformity: { organizationId: orgId } }, _count: { _all: true } }),
    prisma.incident.findMany({
      where:   { organizationId: orgId },
      orderBy: { occurredAt: 'desc' },
      take:    10,
    }),
    prisma.nonConformity.findMany({
      where:   { organizationId: orgId, status: { in: ['OPEN', 'IN_TREATMENT'] } },
      orderBy: { dueDate: 'asc' },
      include: { responsible: { select: { name: true } } },
    }),
  ])

  // Calcular KPIs
  const fatalCount   = await prisma.incident.count({ where: { organizationId: orgId, severity: 'FATAL' } })
  const seriousCount = await prisma.incident.count({ where: { organizationId: orgId, severity: 'SERIOUS' } })
  const openInc      = await prisma.incident.count({ where: { organizationId: orgId, status: { not: 'CLOSED' } } })

  const critRisks = risks.find(r => r.riskLevel === 'CRITICAL')?._count._all ?? 0
  const highRisks = risks.find(r => r.riskLevel === 'HIGH')?._count._all     ?? 0

  const allItems      = audits.flatMap(a => a.items)
  const conformItems  = allItems.filter(i => i.result === 'CONFORM').length
  const answeredItems = allItems.filter(i => i.result !== 'NOT_APPLICABLE').length
  const conformityPct = answeredItems > 0 ? Math.round((conformItems / answeredItems) * 100) : 0

  const openNcrCount    = ncrs.find(n => n.status === 'OPEN')?._count._all         ?? 0
  const treatNcrCount   = ncrs.find(n => n.status === 'IN_TREATMENT')?._count._all ?? 0
  const overdueNcrs     = openNcrs.filter(n => new Date(n.dueDate) < now).length

  const overdueActions    = actions.find(a => a.status === 'OVERDUE')?._count._all    ?? 0
  const completedActions  = actions.find(a => a.status === 'COMPLETED')?._count._all  ?? 0
  const totalActions      = actions.reduce((s, a) => s + a._count._all, 0)

  const monthName = now.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })
  const monthStr  = monthName.charAt(0).toUpperCase() + monthName.slice(1)

// Substituir o createElement e renderToBuffer no final da route:
// Substituir o createElement e renderToBuffer no final da route:
const element = createElement(MonthlyDashboard, {
  orgName:  org.name,
  month:    monthStr,
  kpis: {
    incidents:         { total: incidents._count._all, fatal: fatalCount, serious: seriousCount, open: openInc },
    risks:             { total: risks.reduce((s, r) => s + r._count._all, 0), critical: critRisks, high: highRisks },
    audits:            { total: audits.length, completed: audits.length, conformityPct },
    ncrs:              { total: openNcrCount + treatNcrCount, open: openNcrCount, overdue: overdueNcrs },
    correctiveActions: { total: totalActions, overdue: overdueActions, completedThisMonth: completedActions },
  },
  recentIncidents,
  openNcrs,
}) as unknown as ReactElement<DocumentProps>

const buffer = await renderToBuffer(element)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type':        'application/pdf',
      'Content-Disposition': `inline; filename="dashboard-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}.pdf"`,
    },
  })
}