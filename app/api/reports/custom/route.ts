// app/api/reports/custom/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import type { ReactElement } from 'react'
import type { DocumentProps } from '@react-pdf/renderer'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { CustomReport } from '@/lib/pdf/templates/custom-report'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const orgId            = session.user.organizationId
  const { searchParams } = req.nextUrl

  const sections          = searchParams.get('sections')?.split(',') ?? []
  const title             = searchParams.get('title')            ?? 'Relatório SST'
  const dateFromParam     = searchParams.get('dateFrom')         ?? undefined
  const dateToParam       = searchParams.get('dateTo')           ?? undefined
  const userId            = searchParams.get('userId')           ?? undefined
  const incidentSeverity  = searchParams.get('incidentSeverity') ?? undefined
  const incidentStatus    = searchParams.get('incidentStatus')   ?? undefined
  const riskLevel         = searchParams.get('riskLevel')        ?? undefined
  const ncrStatus         = searchParams.get('ncrStatus')        ?? undefined
  const includeClosedNcrs = searchParams.get('includeClosedNcrs') === '1'

  const dateFrom = dateFromParam ? new Date(dateFromParam)                  : undefined
  const dateTo   = dateToParam   ? new Date(`${dateToParam}T23:59:59`)      : undefined

  const org = await prisma.organization.findFirst({ where: { id: orgId } })
  if (!org) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  // Buscar utilizador seleccionado para mostrar no filtro do PDF
  const selectedUser = userId
    ? await prisma.user.findFirst({ where: { id: userId }, select: { name: true } })
    : null

  const [incidents, risks, audits, ncrs, actions] = await Promise.all([

    sections.includes('incidents') ? prisma.incident.findMany({
      where: {
        organizationId: orgId,
        ...(incidentSeverity && { severity: incidentSeverity as any }),
        ...(incidentStatus   && { status:   incidentStatus   as any }),
        ...(userId           && { reportedById: userId }),
        ...(dateFrom || dateTo ? {
          occurredAt: {
            ...(dateFrom && { gte: dateFrom }),
            ...(dateTo   && { lte: dateTo   }),
          },
        } : {}),
      },
      orderBy: { occurredAt: 'desc' },
      include: {
        reportedBy:   { select: { name: true } },
        investigator: { select: { name: true } },
      },
    }) : Promise.resolve([]),

    sections.includes('risks') ? prisma.risk.findMany({
      where: {
        organizationId: orgId,
        ...(riskLevel && { riskLevel:      riskLevel as any }),
        ...(userId    && { responsibleId:  userId }),
      },
      orderBy: [{ riskLevel: 'desc' }, { riskScore: 'desc' }],
      include: { responsible: { select: { name: true } } },
    }) : Promise.resolve([]),

    sections.includes('audits') ? prisma.audit.findMany({
      where: {
        organizationId: orgId,
        ...(userId && { auditorId: userId }),
        ...(dateFrom || dateTo ? {
          scheduledAt: {
            ...(dateFrom && { gte: dateFrom }),
            ...(dateTo   && { lte: dateTo   }),
          },
        } : {}),
      },
      orderBy: { scheduledAt: 'desc' },
      include: {
        auditor: { select: { name: true } },
        items:   true,
      },
    }) : Promise.resolve([]),

    sections.includes('ncrs') || sections.includes('corrective_actions')
      ? prisma.nonConformity.findMany({
          where: {
            organizationId: orgId,
            ...(ncrStatus
              ? { status: ncrStatus as any }
              : !includeClosedNcrs
                ? { status: { not: 'CLOSED' as any } }
                : {}
            ),
            ...(userId && { responsibleId: userId }),
            ...(dateFrom || dateTo ? {
              createdAt: {
                ...(dateFrom && { gte: dateFrom }),
                ...(dateTo   && { lte: dateTo   }),
              },
            } : {}),
          },
          orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
          include: {
            responsible: { select: { name: true } },
            audit:       { select: { code: true } },
            incident:    { select: { code: true } },
            correctiveActions: {
              include: { responsible: { select: { name: true } } },
            },
          },
        })
      : Promise.resolve([]),

    sections.includes('corrective_actions') ? prisma.correctiveAction.findMany({
      where: {
        nonConformity: { organizationId: orgId },
        ...(userId && { responsibleId: userId }),
      },
      include: {
        responsible:   { select: { name: true } },
        nonConformity: { select: { code: true, isoClause: true } },
      },
    }) : Promise.resolve([]),
  ])

  // KPIs — sempre sobre toda a organização
  const [
    totalIncidents,
    openIncidents,
    criticalRisks,
    highRisks,
    openNcrs,
    overdueActions,
    completedAudits,
  ] = await Promise.all([
    prisma.incident.count({ where: { organizationId: orgId } }),
    prisma.incident.count({ where: { organizationId: orgId, status: { not: 'CLOSED' } } }),
    prisma.risk.count({ where: { organizationId: orgId, riskLevel: 'CRITICAL' } }),
    prisma.risk.count({ where: { organizationId: orgId, riskLevel: 'HIGH' } }),
    prisma.nonConformity.count({ where: { organizationId: orgId, status: { in: ['OPEN', 'IN_TREATMENT'] } } }),
    prisma.correctiveAction.count({ where: { nonConformity: { organizationId: orgId }, status: 'OVERDUE' } }),
    prisma.audit.count({ where: { organizationId: orgId, status: 'COMPLETED' } }),
  ])

  const periodoLabel = dateFromParam && dateToParam
    ? `${dateFromParam} → ${dateToParam}`
    : dateFromParam
      ? `Desde ${dateFromParam}`
      : dateToParam
        ? `Até ${dateToParam}`
        : undefined

  const element = createElement(CustomReport, {
    orgName:     org.name,
    title,
    sections,
    kpis: {
      totalIncidents,
      openIncidents,
      criticalRisks,
      highRisks,
      openNcrs,
      overdueActions,
      completedAudits,
    },
    incidents,
    risks,
    audits,
    ncrs,
    actions,
    generatedAt: new Date(),
    filters: {
      periodo:          periodoLabel,
      utilizador:       selectedUser?.name,
      incidentSeverity,
      incidentStatus,
      riskLevel,
      ncrStatus,
    },
  }) as unknown as ReactElement<DocumentProps>

  const buffer = await renderToBuffer(element)
  const slug   = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type':        'application/pdf',
      'Content-Disposition': `inline; filename="${slug}.pdf"`,
    },
  })
}