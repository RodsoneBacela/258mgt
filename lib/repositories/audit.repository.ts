// lib/repositories/audit.repository.ts
import { prisma } from '@/lib/prisma'
import { ISO_45001_CLAUSES } from '@/prisma/iso-clauses'
import type { AuditCreateInput, AuditItemUpdateInput } from '@/lib/schemas/audit.schema'

export type AuditFilters = {
  organizationId: string
  status?:        string
  search?:        string
}

async function generateAuditCode(organizationId: string): Promise<string> {
  const year  = new Date().getFullYear()
  const count = await prisma.audit.count({ where: { organizationId } })
  const seq   = String(count + 1).padStart(4, '0')
  return `AUD-${year}-${seq}`
}

export async function findAllAudits(filters: AuditFilters) {
  const { organizationId, status, search } = filters

  return prisma.audit.findMany({
    where: {
      organizationId,
      ...(status && { status: status as any }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { code:  { contains: search, mode: 'insensitive' } },
          { scope: { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: { scheduledAt: 'desc' },
    include: {
      auditor: { select: { id: true, name: true } },
      _count:  { select: { items: true, nonConformities: true } },
    },
  })
}

export async function findAuditById(id: string, organizationId: string) {
  return prisma.audit.findFirst({
    where: { id, organizationId },
    include: {
      auditor: { select: { id: true, name: true, role: true } },
      items: {
        orderBy: { isoClause: 'asc' },
        include: {
          nonConformities: {
            select: { id: true, code: true, status: true },
          },
          evidences: {
            orderBy: { createdAt: 'desc' },
          },
        },
      },
      nonConformities: {
        select: { id: true, code: true, status: true, severity: true, description: true },
      },
    },
  })
}

export async function createAudit(
  data:           AuditCreateInput,
  organizationId: string,
) {
  const code = await generateAuditCode(organizationId)

  // Filtra cláusulas seleccionadas
  const selectedClauses = ISO_45001_CLAUSES.filter((c) =>
    data.clauses.includes(c.clause)
  )

  return prisma.audit.create({
    data: {
      organizationId,
      code,
      title:       data.title,
      scope:       data.scope,
      scheduledAt: new Date(data.scheduledAt),
      auditorId:   data.auditorId,
      status:      'PLANNED',
      // Gera AuditItems a partir das cláusulas seleccionadas
      items: {
        create: selectedClauses.map((c) => ({
          isoClause: c.clause,
          question:  c.question,
          result:    'NOT_APPLICABLE' as const,
        })),
      },
    },
    include: { items: true },
  })
}

export async function updateAuditItem(
  itemId: string,
  data:   AuditItemUpdateInput,
) {
  return prisma.auditItem.update({
    where: { id: itemId },
    data: {
      result:   data.result,
      evidence: data.evidence ?? null,
      notes:    data.notes    ?? null,
    },
  })
}

export async function startAudit(id: string, organizationId: string) {
  return prisma.audit.update({
    where: { id },
    data:  {
      status:      'IN_PROGRESS',
      conductedAt: new Date(),
    },
  })
}

export async function completeAudit(
  id:             string,
  organizationId: string,
  summary:        string,
) {
  return prisma.audit.update({
    where: { id },
    data:  { status: 'COMPLETED', summary },
  })
}

export async function getAuditProgress(auditId: string) {
  const items = await prisma.auditItem.findMany({
    where:  { auditId },
    select: { result: true },
  })

  const total        = items.length
  const answered     = items.filter(i => i.result !== 'NOT_APPLICABLE').length
  const nonConform   = items.filter(i => i.result === 'NON_CONFORM').length
  const conform      = items.filter(i => i.result === 'CONFORM').length
  const observations = items.filter(i => i.result === 'OBSERVATION').length

  return { total, answered, nonConform, conform, observations }
}