// lib/repositories/corrective-action.repository.ts
import { prisma } from '@/lib/prisma'
import type {
  CorrectiveActionCreateInput,
  CorrectiveActionUpdateInput,
} from '@/lib/schemas/corrective-action.schema'

async function generateActionCode(organizationId: string): Promise<string> {
  const year  = new Date().getFullYear()
  const count = await prisma.correctiveAction.count({
    where: { nonConformity: { organizationId } },
  })
  const seq = String(count + 1).padStart(4, '0')
  return `AC-${year}-${seq}`
}

export async function findAllCorrectiveActions(organizationId: string, filters?: {
  status?: string
  search?: string
}) {
  return prisma.correctiveAction.findMany({
    where: {
      nonConformity: { organizationId },
      ...(filters?.status && { status: filters.status as any }),
      ...(filters?.search && {
        OR: [
          { code:        { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: [
      { dueDate: 'asc' },
      { status:  'asc' },
    ],
    include: {
      responsible:   { select: { id: true, name: true } },
      nonConformity: { select: { id: true, code: true, isoClause: true } },
    },
  })
}

export async function createCorrectiveAction(
  ncrId:          string,
  organizationId: string,
  data:           CorrectiveActionCreateInput,
) {
  const code = await generateActionCode(organizationId)

  return prisma.correctiveAction.create({
    data: {
      nonConformityId: ncrId,
      code,
      description:     data.description,
      type:            data.type,
      responsibleId:   data.responsibleId,
      dueDate:         new Date(data.dueDate),
      status:          'PLANNED',
    },
  })
}

export async function updateCorrectiveAction(
  id:   string,
  data: CorrectiveActionUpdateInput,
) {
  return prisma.correctiveAction.update({
    where: { id },
    data: {
      ...(data.status        && { status:        data.status        as any }),
      ...(data.evidence      !== undefined && { evidence:      data.evidence }),
      ...(data.effectiveness && { effectiveness: data.effectiveness as any }),
      ...(data.completedAt   && { completedAt:   new Date(data.completedAt) }),
    },
  })
}

// Marca ACs atrasadas automaticamente
export async function markOverdueActions(organizationId: string): Promise<number> {
  const result = await prisma.correctiveAction.updateMany({
    where: {
      nonConformity: { organizationId },
      status:   { in: ['PLANNED', 'IN_PROGRESS'] },
      dueDate:  { lt: new Date() },
    },
    data: { status: 'OVERDUE' },
  })
  return result.count
}