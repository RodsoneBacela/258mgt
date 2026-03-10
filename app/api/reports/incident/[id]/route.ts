import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import type { ReactElement } from 'react'
import type { DocumentProps } from '@react-pdf/renderer'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { findIncidentById } from '@/lib/repositories/incident.repository'
import { IncidentReport } from '@/lib/pdf/templates/incident'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { id }  = await params
  const org      = await prisma.organization.findFirst({ where: { id: session.user.organizationId } })
  const incident = await findIncidentById(id, session.user.organizationId)

  if (!incident || !org) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  const element = createElement(IncidentReport, {
    incident,
    orgName: org.name,
  }) as unknown as ReactElement<DocumentProps>

  const buffer = await renderToBuffer(element)

  return new NextResponse(new Uint8Array(buffer), {
  headers: {
    'Content-Type':        'application/pdf',
    'Content-Disposition': `inline; filename="${incident.code}.pdf"`,
  },
})
}