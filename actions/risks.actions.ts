// actions/risks.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { assertCan } from '@/lib/permissions'
import { RiskCreateSchema, RiskUpdateSchema } from '@/lib/schemas/risk.schema'
import { createRisk, updateRisk, deleteRisk } from '@/lib/repositories/risk.repository'
import { logAction } from '@/lib/audit-log'

export async function createRiskAction(formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'create', 'risks')

  const raw = {
    description:      formData.get('description'),
    area:             formData.get('area'),
    process:          formData.get('process')          || undefined,
    hazardType:       formData.get('hazardType'),
    probability:      formData.get('probability'),
    severity:         formData.get('severity'),
    existingControls: formData.get('existingControls') || undefined,
    responsibleId:    formData.get('responsibleId'),
    reviewDate:       formData.get('reviewDate'),
  }

  const parsed = RiskCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  let riskId: string

  try {
    const risk = await createRisk(parsed.data, user.organizationId)
    riskId = risk.id

  await logAction({
  organizationId: user.organizationId,
  userId:         user.id,
  action:         'CREATE',
  entityType:     'Risk',
  entityId:       risk.id,
  changes:        { code: risk.code, riskLevel: risk.riskLevel, riskScore: risk.riskScore },
})
  } catch {
    return { error: 'Erro ao criar risco. Tente novamente.' }
  }

  revalidatePath('/risks')
  redirect(`/risks/${riskId}`)
}

export async function updateRiskAction(id: string, formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'risks')

  const raw = {
    description:      formData.get('description')      || undefined,
    area:             formData.get('area')             || undefined,
    process:          formData.get('process')          || undefined,
    hazardType:       formData.get('hazardType')       || undefined,
    probability:      formData.get('probability')      || undefined,
    severity:         formData.get('severity')         || undefined,
    existingControls: formData.get('existingControls') || undefined,
    responsibleId:    formData.get('responsibleId')    || undefined,
    reviewDate:       formData.get('reviewDate')       || undefined,
    status:           formData.get('status')           || undefined,
  }

  const parsed = RiskUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  try {
    await updateRisk(id, user.organizationId, parsed.data)
    await logAction({
  organizationId: user.organizationId,
  userId:         user.id,
  action:         'UPDATE',
  entityType:     'Risk',
  entityId:       id,
  changes:        { status: parsed.data.status },
})
  } catch {
    return { error: 'Erro ao actualizar risco.' }
  }

  revalidatePath('/risks')
  revalidatePath(`/risks/${id}`)
  return { success: true }
}

export async function deleteRiskAction(id: string) {
  const user = await getCurrentUser()
  assertCan(user.role, 'delete', 'risks')

  try {
    await deleteRisk(id, user.organizationId)
    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'DELETE',
      entityType:     'Risk',
      entityId:       id,
    })
  } catch {
    return { error: 'Erro ao apagar risco.' }
  }

  revalidatePath('/risks')
  redirect('/risks')
}