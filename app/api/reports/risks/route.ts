import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import type { ReactElement } from 'react'
import type { DocumentProps } from '@react-pdf/renderer'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { RiskMatrixReport } from '@/lib/pdf/templates/risk-matrix'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const org   = await prisma.organization.findFirst({ where: { id: session.user.organizationId } })
  const risks = await prisma.risk.findMany({
    where:   { organizationId: session.user.organizationId },
    orderBy: [{ riskLevel: 'desc' }, { riskScore: 'desc' }],
    include: { responsible: { select: { id: true, name: true } } },
  })

  if (!org) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  const element = createElement(RiskMatrixReport, {
    risks,
    orgName: org.name,
  }) as unknown as ReactElement<DocumentProps>

  const buffer = await renderToBuffer(element)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type':        'application/pdf',
      'Content-Disposition': `inline; filename="matriz-riscos.pdf"`,
    },
  })
}