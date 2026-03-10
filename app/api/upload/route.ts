// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { storage, ACCEPTED_MIME_TYPES, MAX_FILE_SIZE, getFileType } from '@/lib/storage'

export async function POST(req: NextRequest) {
  // Autenticação
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const formData = await req.formData()
  const file     = formData.get('file') as File | null
  const folder   = formData.get('folder') as string | null  // 'incidents' | 'risks' | etc
  const entityId = formData.get('entityId') as string | null
  const entity   = formData.get('entity') as string | null  // 'incident' | 'risk' | etc

  // Validações
  if (!file || !folder || !entityId || !entity) {
    return NextResponse.json({ error: 'Parâmetros em falta' }, { status: 400 })
  }

  if (!ACCEPTED_MIME_TYPES.includes(file.type as any)) {
    return NextResponse.json({ error: 'Tipo de ficheiro não suportado' }, { status: 400 })
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Ficheiro demasiado grande (máx. 10MB)' }, { status: 400 })
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())

    const result = await storage.upload({
      buffer,
      fileName: file.name,
      mimeType: file.type,
      folder,
    })

    // Cria registo na base de dados
    const evidence = await prisma.evidence.create({
      data: {
        fileName:    file.name,
        fileType:    getFileType(file.type),
        mimeType:    file.type,
        size:        file.size,
        storageKey:  result.storageKey,
        storageUrl:  result.storageUrl,
        uploadedById: session.user.id,

        // Liga ao entity correcto
        ...(entity === 'incident'         && { incidentId:         entityId }),
        ...(entity === 'risk'             && { riskId:             entityId }),
        ...(entity === 'auditItem'        && { auditItemId:        entityId }),
        ...(entity === 'nonConformity'    && { nonConformityId:    entityId }),
        ...(entity === 'correctiveAction' && { correctiveActionId: entityId }),
      },
    })

    return NextResponse.json({ success: true, evidence })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Erro ao fazer upload' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const { evidenceId } = await req.json()
  if (!evidenceId) {
    return NextResponse.json({ error: 'ID em falta' }, { status: 400 })
  }

  try {
    const evidence = await prisma.evidence.findFirst({
      where: { id: evidenceId, uploadedById: session.user.id },
    })

    if (!evidence) {
      return NextResponse.json({ error: 'Evidência não encontrada' }, { status: 404 })
    }

    await storage.delete(evidence.storageKey)
    await prisma.evidence.delete({ where: { id: evidenceId } })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao apagar' }, { status: 500 })
  }
}