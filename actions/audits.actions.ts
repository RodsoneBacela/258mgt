// actions/audits.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { assertCan } from '@/lib/permissions'
import {
  AuditCreateSchema,
  AuditItemUpdateSchema,
  AuditCompleteSchema,
} from '@/lib/schemas/audit.schema'
import {
  createAudit,
  updateAuditItem,
  startAudit,
  completeAudit,
} from '@/lib/repositories/audit.repository'
import { generateNcrsFromAudit } from '@/lib/services/ncr.generator'
import { logAction } from '@/lib/audit-log'

export async function createAuditAction(formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'create', 'audits')

  // clauses vêm como múltiplos valores do mesmo campo
  const clauses = formData.getAll('clauses').map(String)

  const raw = {
    title:       formData.get('title'),
    scope:       formData.get('scope'),
    scheduledAt: formData.get('scheduledAt'),
    auditorId:   formData.get('auditorId'),
    clauses,
  }

  const parsed = AuditCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  let auditId: string

  try {
    const audit = await createAudit(parsed.data, user.organizationId)
    auditId = audit.id
    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'CREATE',
      entityType:     'Audit',
      entityId:       audit.id,
      changes:        { code: audit.code, clauseCount: parsed.data.clauses.length },
    })
  } catch {
    return { error: 'Erro ao criar auditoria. Tente novamente.' }
  }

  revalidatePath('/audits')
  redirect(`/audits/${auditId}`)
}

export async function updateAuditItemAction(
  itemId:  string,
  auditId: string,
  formData: FormData,
) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'audits')

  const raw = {
    result:   formData.get('result'),
    evidence: formData.get('evidence') || undefined,
    notes:    formData.get('notes')    || undefined,
  }

  const parsed = AuditItemUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  try {
    await updateAuditItem(itemId, parsed.data)
  } catch {
    return { error: 'Erro ao actualizar item.' }
  }

  revalidatePath(`/audits/${auditId}`)
  return { success: true }
}

export async function startAuditAction(auditId: string) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'audits')

  try {
    await startAudit(auditId, user.organizationId)

    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'START',
      entityType:     'Audit',
      entityId:       auditId,
    })
  } catch {
    return { error: 'Erro ao iniciar auditoria.' }
  }

  revalidatePath(`/audits/${auditId}`)
  revalidatePath('/audits')
  return { success: true }
}

export async function completeAuditAction(auditId: string, formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'audits')

  const raw = { summary: formData.get('summary') }

  const parsed = AuditCompleteSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Sumário obrigatório' }
  }

  try {
    const audit = await completeAudit(auditId, user.organizationId, parsed.data.summary)

    // ISO 45001 Cláusula 10.2 — gera NCs automaticamente ao concluir
    const ncrCount = await generateNcrsFromAudit(
      auditId,
      audit.code,
      user.organizationId,
      user.id,
    )

    revalidatePath(`/audits/${auditId}`)
    revalidatePath('/audits')
    revalidatePath('/non-conformities')

    return { success: true, ncrCount }

    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'COMPLETE',
      entityType:     'Audit',
      entityId:       auditId,
      changes:        { ncrGenerated: ncrCount },
    })
  } catch {
    return { error: 'Erro ao concluir auditoria.' }
  }
}