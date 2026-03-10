// lib/services/ncr.generator.ts
// ISO 45001 Cláusula 10.2

import { prisma } from '@/lib/prisma'
import type { IncidentSeverity } from '@prisma/client'

const SEVERITIES_THAT_REQUIRE_NC: IncidentSeverity[] = ['FATAL', 'SERIOUS']

async function generateNcrCode(organizationId: string): Promise<string> {
  const year  = new Date().getFullYear()
  const count = await prisma.nonConformity.count({ where: { organizationId } })
  const seq   = String(count + 1).padStart(4, '0')
  return `NC-${year}-${seq}`
}

// NC a partir de incidente — já existia
export async function generateNcrFromIncident(
  incidentId:     string,
  organizationId: string,
  severity:       IncidentSeverity,
  title:          string,
  responsibleId:  string,
): Promise<void> {
  if (!SEVERITIES_THAT_REQUIRE_NC.includes(severity)) return

  const existing = await prisma.nonConformity.findFirst({
    where: { incidentId, organizationId },
  })
  if (existing) return

  const code    = await generateNcrCode(organizationId)
  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + 30)

  await prisma.nonConformity.create({
    data: {
      organizationId,
      incidentId,
      code,
      description:   `NC gerada automaticamente a partir do incidente: ${title}`,
      isoClause:     '10.2',
      severity:      severity === 'FATAL' ? 'MAJOR' : 'MINOR',
      status:        'OPEN',
      responsibleId,
      dueDate,
    },
  })
}

// NC a partir de AuditItem NON_CONFORM — novo
export async function generateNcrsFromAudit(
  auditId:        string,
  auditCode:      string,
  organizationId: string,
  responsibleId:  string,
): Promise<number> {
  // Busca todos os itens NON_CONFORM sem NC já criada
  const nonConformItems = await prisma.auditItem.findMany({
    where: {
      auditId,
      result: 'NON_CONFORM',
      nonConformities: { none: {} }, // sem NC associada ainda
    },
  })

  if (nonConformItems.length === 0) return 0

  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + 30)

  // Cria NCs em paralelo
  await Promise.all(
    nonConformItems.map(async (item) => {
      const code = await generateNcrCode(organizationId)

      await prisma.nonConformity.create({
        data: {
          organizationId,
          auditId,
          auditItemId:   item.id,
          code,
          description:   `Não conformidade identificada na cláusula ${item.isoClause} — Auditoria ${auditCode}`,
          isoClause:     item.isoClause,
          severity:      'MINOR',
          status:        'OPEN',
          responsibleId,
          dueDate,
        },
      })
    })
  )

  return nonConformItems.length
}