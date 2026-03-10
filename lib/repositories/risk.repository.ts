// lib/repositories/risk.repository.ts
import { prisma } from '@/lib/prisma'
import { evaluateRisk } from '@/lib/services/risk.calculator'
import type { RiskCreateInput, RiskUpdateInput } from '@/lib/schemas/risk.schema'

export type RiskFilters = {
  organizationId: string
  riskLevel?:     string
  hazardType?:    string
  status?:        string
  search?:        string
}

async function generateRiskCode(organizationId: string): Promise<string> {
  const year  = new Date().getFullYear()
  const count = await prisma.risk.count({ where: { organizationId } })
  const seq   = String(count + 1).padStart(4, '0')
  return `RSK-${year}-${seq}`
}

export async function findAllRisks(filters: RiskFilters) {
  const { organizationId, riskLevel, hazardType, status, search } = filters

  return prisma.risk.findMany({
    where: {
      organizationId,
      ...(riskLevel  && { riskLevel:  riskLevel  as any }),
      ...(hazardType && { hazardType: hazardType as any }),
      ...(status     && { status:     status     as any }),
      ...(search     && {
        OR: [
          { description: { contains: search, mode: 'insensitive' } },
          { code:        { contains: search, mode: 'insensitive' } },
          { area:        { contains: search, mode: 'insensitive' } },
          { process:     { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: [
      { riskScore: 'desc' }, // mais críticos primeiro
      { createdAt: 'desc' },
    ],
    include: {
      responsible: { select: { id: true, name: true } },
    },
  })
}

export async function findRiskById(id: string, organizationId: string) {
  return prisma.risk.findFirst({
    where: { id, organizationId },
    include: {
      responsible: { select: { id: true, name: true, role: true } },
      evidences: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })
}

export async function createRisk(
  data:           RiskCreateInput,
  organizationId: string,
) {
  const code             = await generateRiskCode(organizationId)
  const { score, level } = evaluateRisk(data.probability, data.severity)

  return prisma.risk.create({
    data: {
      organizationId,
      code,
      description:      data.description,
      area:             data.area,
      process:          data.process          ?? null,
      hazardType:       data.hazardType,
      probability:      data.probability,
      severity:         data.severity,
      riskScore:        score,
      riskLevel:        level,
      existingControls: data.existingControls ?? null,
      responsibleId:    data.responsibleId,
      reviewDate:       new Date(data.reviewDate),
      status:           'IDENTIFIED',
    },
  })
}

export async function updateRisk(
  id:             string,
  organizationId: string,
  data:           RiskUpdateInput,
) {
  // Recalcula score e level se prob ou sev mudarem
  let riskScore: number | undefined
  let riskLevel: any    | undefined

  if (data.probability !== undefined || data.severity !== undefined) {
    const current = await prisma.risk.findFirst({
      where:  { id, organizationId },
      select: { probability: true, severity: true },
    })
    if (current) {
      const prob = data.probability ?? current.probability
      const sev  = data.severity    ?? current.severity
      const calc = evaluateRisk(prob, sev)
      riskScore  = calc.score
      riskLevel  = calc.level
    }
  }

  return prisma.risk.update({
    where: { id },
    data: {
      ...(data.description      !== undefined && { description:      data.description }),
      ...(data.area             !== undefined && { area:             data.area }),
      ...(data.process          !== undefined && { process:          data.process }),
      ...(data.hazardType       !== undefined && { hazardType:       data.hazardType }),
      ...(data.probability      !== undefined && { probability:      data.probability }),
      ...(data.severity         !== undefined && { severity:         data.severity }),
      ...(riskScore             !== undefined && { riskScore }),
      ...(riskLevel             !== undefined && { riskLevel }),
      ...(data.existingControls !== undefined && { existingControls: data.existingControls }),
      ...(data.responsibleId    !== undefined && { responsibleId:    data.responsibleId }),
      ...(data.reviewDate       !== undefined && { reviewDate:       new Date(data.reviewDate) }),
      ...(data.status           !== undefined && { status:           data.status }),
    },
  })
}

export async function deleteRisk(id: string, organizationId: string) {
  const risk = await prisma.risk.findFirst({ where: { id, organizationId } })
  if (!risk) throw new Error('Risk not found')
  return prisma.risk.delete({ where: { id } })
}