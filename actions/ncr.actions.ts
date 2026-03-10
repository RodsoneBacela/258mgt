// actions/ncr.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { assertCan } from '@/lib/permissions'
import { NcrUpdateSchema, NcrCreateSchema } from '@/lib/schemas/ncr.schema'
import { updateNcr, createNcr } from '@/lib/repositories/ncr.repository'
import { logAction } from '@/lib/audit-log'

export async function createNcrAction(formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'create', 'non-conformities')

  const raw = {
    description:   formData.get('description'),
    isoClause:     formData.get('isoClause'),
    severity:      formData.get('severity'),
    responsibleId: formData.get('responsibleId'),
    dueDate:       formData.get('dueDate'),
  }

  const parsed = NcrCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  let ncrId: string

  try {
    const ncr = await createNcr(user.organizationId, parsed.data)
    ncrId = ncr.id

    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'CREATE',
      entityType:     'NonConformity',
      entityId:       ncr.id,
      changes:        { code: ncr.code, severity: ncr.severity, isoClause: ncr.isoClause },
    })

  } catch {
    return { error: 'Erro ao criar não conformidade.' }
  }

  revalidatePath('/non-conformities')
  redirect(`/non-conformities/${ncrId}`)
}

export async function updateNcrAction(id: string, formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'non-conformities')

  const raw = {
    status:        formData.get('status')        || undefined,
    responsibleId: formData.get('responsibleId') || undefined,
    dueDate:       formData.get('dueDate')       || undefined,
  }

  const parsed = NcrUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  try {
    await updateNcr(id, user.organizationId, parsed.data)

    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'STATUS_CHANGE',
      entityType:     'NonConformity',
      entityId:       id,
      changes:        { status: parsed.data.status },
    })

  } catch {
    return { error: 'Erro ao actualizar não conformidade.' }
  }

  revalidatePath('/non-conformities')
  revalidatePath(`/non-conformities/${id}`)
  return { success: true }
}