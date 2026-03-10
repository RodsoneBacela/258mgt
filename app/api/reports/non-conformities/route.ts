import { NextRequest, NextResponse } from 'next/server'
import { renderToBuffer } from '@react-pdf/renderer'
import { createElement } from 'react'
import type { ReactElement } from 'react'
import type { DocumentProps } from '@react-pdf/renderer'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { findAllNcrs } from '@/lib/repositories/ncr.repository'
import { NcrListReport } from '@/lib/pdf/templates/ncr-list'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const status   = searchParams.get('status')   ?? undefined
  const severity = searchParams.get('severity') ?? undefined

  const org  = await prisma.organization.findFirst({ where: { id: session.user.organizationId } })
  const ncrs = await findAllNcrs({ organizationId: session.user.organizationId, status, severity })

  if (!org) return NextResponse.json({ error: 'Não encontrado' }, { status: 404 })

  const element = createElement(NcrListReport, {
    ncrs,
    orgName: org.name,
    filters: { status, severity },
  }) as unknown as ReactElement<DocumentProps>

  const buffer = await renderToBuffer(element)

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type':        'application/pdf',
      'Content-Disposition': `inline; filename="nao-conformidades.pdf"`,
    },
  })
}