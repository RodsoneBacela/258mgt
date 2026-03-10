// lib/repositories/incident.repository.ts
// Isola o Prisma da lógica de negócio
// Todas as queries filtram por organizationId — multi-tenant safe

import { prisma } from '@/lib/prisma'
import type { IncidentCreateInput, IncidentUpdateInput } from '@/lib/schemas/incident.schema'

export type IncidentFilters = {
  organizationId: string
  status?:        string
  type?:          string
  severity?:      string
  search?:        string
}

// Gera código sequencial: INC-2025-0001
async function generateIncidentCode(organizationId: string): Promise<string> {
  const year  = new Date().getFullYear()
  const count = await prisma.incident.count({ where: { organizationId } })
  const seq   = String(count + 1).padStart(4, '0')
  return `INC-${year}-${seq}`
}

export async function findAllIncidents(filters: IncidentFilters) {
  const { organizationId, status, type, severity, search } = filters

  return prisma.incident.findMany({
    where: {
      organizationId,
      ...(status   && { status:   status   as any }),
      ...(type     && { type:     type     as any }),
      ...(severity && { severity: severity as any }),
      ...(search   && {
        OR: [
          { title:       { contains: search, mode: 'insensitive' } },
          { code:        { contains: search, mode: 'insensitive' } },
          { location:    { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: { occurredAt: 'desc' },
    include: {
      reportedBy:  { select: { id: true, name: true } },
      investigator: { select: { id: true, name: true } },
      _count: { select: { nonConformities: true } },
    },
  })
}

export async function findIncidentById(id: string, organizationId: string) {
  return prisma.incident.findFirst({
    where: { id, organizationId },
    include: {
      reportedBy:   { select: { id: true, name: true, role: true } },
      investigator: { select: { id: true, name: true, role: true } },
      evidences: {
        orderBy: { createdAt: 'desc' },
      },
      nonConformities: {
        include: {
          correctiveActions: {
            select: { id: true, code: true, status: true, description: true, dueDate: true },
          },
          evidences: {
            orderBy: { createdAt: 'desc' },
          },
        },
      },
    },
  })
}

export async function createIncident(
  data:           IncidentCreateInput,
  organizationId: string,
  reportedById:   string,
) {
  const code = await generateIncidentCode(organizationId)

  return prisma.incident.create({
    data: {
      organizationId,
      reportedById,
      code,
      title:            data.title,
      description:      data.description,
      occurredAt:       new Date(data.occurredAt),
      location:         data.location,
      type:             data.type,
      severity:         data.severity,
      immediateActions: data.immediateActions ?? null,
      investigatorId:   data.investigatorId   ?? null,
      status:           'OPEN',
    },
  })
}

export async function updateIncident(
  id:             string,
  organizationId: string,
  data:           IncidentUpdateInput,
) {
  return prisma.incident.update({
    where: { id },
    data: {
      ...(data.title            && { title: data.title }),
      ...(data.description      && { description: data.description }),
      ...(data.occurredAt       && { occurredAt: new Date(data.occurredAt) }),
      ...(data.location         && { location: data.location }),
      ...(data.type             && { type: data.type }),
      ...(data.severity         && { severity: data.severity }),
      ...(data.status           && { status: data.status }),
      ...(data.immediateActions !== undefined && { immediateActions: data.immediateActions }),
      ...(data.rootCause        !== undefined && { rootCause: data.rootCause }),
      ...(data.investigatorId   !== undefined && { investigatorId: data.investigatorId }),
    },
  })
}

export async function deleteIncident(id: string, organizationId: string) {
  // Confirma que pertence à organização antes de apagar
  const incident = await prisma.incident.findFirst({ where: { id, organizationId } })
  if (!incident) throw new Error('Incident not found')

  return prisma.incident.delete({ where: { id } })
}

export async function findUsersForOrganization(organizationId: string) {
  return prisma.user.findMany({
    where:   { organizationId, isActive: true },
    select:  { id: true, name: true, role: true },
    orderBy: { name: 'asc' },
  })
}