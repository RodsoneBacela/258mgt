// actions/corrective-actions.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/session'
import { assertCan } from '@/lib/permissions'
import {
  CorrectiveActionCreateSchema,
  CorrectiveActionUpdateSchema,
} from '@/lib/schemas/corrective-action.schema'
import {
  createCorrectiveAction,
  updateCorrectiveAction,
} from '@/lib/repositories/corrective-action.repository'
import { autoCloseNcrIfResolved } from '@/lib/repositories/ncr.repository'
import { logAction } from '@/lib/audit-log'

export async function createCorrectiveActionAction(
  ncrId:    string,
  formData: FormData,
) {
  const user = await getCurrentUser()
  assertCan(user.role, 'create', 'corrective-actions')

  const raw = {
    description:   formData.get('description'),
    type:          formData.get('type'),
    responsibleId: formData.get('responsibleId'),
    dueDate:       formData.get('dueDate'),
  }

  const parsed = CorrectiveActionCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  try {
    await createCorrectiveAction(ncrId, user.organizationId, parsed.data)
    const ac = await createCorrectiveAction(ncrId, user.organizationId, parsed.data)
    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'CREATE',
      entityType:     'CorrectiveAction',
      entityId:       ac.id,
      changes:        { code: ac.code, type: ac.type, ncrId },
    })
  } catch {
    return { error: 'Erro ao criar acção corretiva.' }
  }

  revalidatePath(`/non-conformities/${ncrId}`)
  revalidatePath('/corrective-actions')
  return { success: true }
}

export async function updateCorrectiveActionAction(
  id:    string,
  ncrId: string,
  formData: FormData,
) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'corrective-actions')

  const raw = {
    status:        formData.get('status')        || undefined,
    evidence:      formData.get('evidence')      || undefined,
    effectiveness: formData.get('effectiveness') || undefined,
    completedAt:   formData.get('completedAt')   || undefined,
  }

  const parsed = CorrectiveActionUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  try {
    await updateCorrectiveAction(id, parsed.data)
    // ISO 45001 — fecha NC automaticamente se todas as ACs forem VERIFIED + EFFECTIVE
    await autoCloseNcrIfResolved(ncrId)
    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'STATUS_CHANGE',
      entityType:     'CorrectiveAction',
      entityId:       id,
      changes:        {
        status:        parsed.data.status,
        effectiveness: parsed.data.effectiveness,
      },
    })
  } catch {
    return { error: 'Erro ao actualizar acção corretiva.' }
  }

  revalidatePath(`/non-conformities/${ncrId}`)
  revalidatePath('/corrective-actions')
  revalidatePath('/non-conformities')
  return { success: true }
}