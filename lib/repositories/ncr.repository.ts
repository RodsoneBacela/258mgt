// lib/repositories/ncr.repository.ts
import { prisma } from '@/lib/prisma'
import type { NcrCreateInput, NcrUpdateInput } from '@/lib/schemas/ncr.schema'

export type NcrFilters = {
  organizationId: string
  status?:        string
  severity?:      string
  search?:        string
}

export async function findAllNcrs(filters: NcrFilters) {
  const { organizationId, status, severity, search } = filters

  return prisma.nonConformity.findMany({
    where: {
      organizationId,
      ...(status   && { status:   status   as any }),
      ...(severity && { severity: severity as any }),
      ...(search   && {
        OR: [
          { code:        { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { isoClause:   { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: [
      { status:    'asc'  },
      { dueDate:   'asc'  },
      { createdAt: 'desc' },
    ],
    include: {
      responsible:      { select: { id: true, name: true } },
      audit:            { select: { id: true, code: true, title: true } },
      incident:         { select: { id: true, code: true, title: true } },
      _count:           { select: { correctiveActions: true } },
    },
  })
}

export async function findNcrById(id: string, organizationId: string) {
  return prisma.nonConformity.findFirst({
    where: { id, organizationId },
    include: {
      responsible: { select: { id: true, name: true, role: true } },
      audit:       { select: { id: true, code: true, title: true } },
      incident:    { select: { id: true, code: true, title: true } },
      auditItem:   { select: { id: true, isoClause: true, question: true } },
      evidences: {
        orderBy: { createdAt: 'desc' },
    },
      correctiveActions: {
        orderBy: { createdAt: 'asc' },
        include: {
          responsible: { select: { id: true, name: true } },
          evidences: {
            orderBy: { createdAt: 'desc' },
            },
        },
      },
    },
  })
}

// Adicionar no final de lib/repositories/ncr.repository.ts

async function generateNcrCode(organizationId: string): Promise<string> {
  const year  = new Date().getFullYear()
  const count = await prisma.nonConformity.count({ where: { organizationId } })
  const seq   = String(count + 1).padStart(4, '0')
  return `NC-${year}-${seq}`
}

export async function createNcr(
  organizationId: string,
  data:           NcrCreateInput,
) {
  const code    = await generateNcrCode(organizationId)
  const dueDate = new Date(data.dueDate)

  return prisma.nonConformity.create({
    data: {
      organizationId,
      code,
      description:   data.description,
      isoClause:     data.isoClause,
      severity:      data.severity,
      status:        'OPEN',
      responsibleId: data.responsibleId,
      dueDate,
    },
  })
}

export async function updateNcr(
  id:             string,
  organizationId: string,
  data:           NcrUpdateInput,
) {
  return prisma.nonConformity.update({
    where: { id },
    data: {
      ...(data.status        && { status:        data.status        as any }),
      ...(data.responsibleId && { responsibleId: data.responsibleId }),
      ...(data.dueDate       && { dueDate:       new Date(data.dueDate) }),
    },
  })
}

// Fecha NC automaticamente quando todas as ACs estão VERIFIED + EFFECTIVE
export async function autoCloseNcrIfResolved(ncrId: string): Promise<boolean> {
  const ncr = await prisma.nonConformity.findFirst({
    where: { id: ncrId },
    include: { correctiveActions: true },
  })

  if (!ncr || ncr.status === 'CLOSED') return false
  if (ncr.correctiveActions.length === 0) return false

  const allVerifiedEffective = ncr.correctiveActions.every(
    (ac) => ac.status === 'VERIFIED' && ac.effectiveness === 'EFFECTIVE'
  )

  if (allVerifiedEffective) {
    await prisma.nonConformity.update({
      where: { id: ncrId },
      data:  { status: 'CLOSED' },
    })
    return true
  }

  return false
}