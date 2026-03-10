// actions/incidents.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { isRedirectError } from 'next/dist/client/components/redirect-error'
import { getCurrentUser } from '@/lib/session'
import { assertCan } from '@/lib/permissions'
import { IncidentCreateSchema, IncidentUpdateSchema } from '@/lib/schemas/incident.schema'
import {
  createIncident,
  updateIncident,
  deleteIncident,
} from '@/lib/repositories/incident.repository'
import { logAction } from '@/lib/audit-log'

export async function createIncidentAction(formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'create', 'incidents')

  const raw = {
    title:            formData.get('title'),
    description:      formData.get('description'),
    occurredAt:       formData.get('occurredAt'),
    location:         formData.get('location'),
    type:             formData.get('type'),
    severity:         formData.get('severity'),
    immediateActions: formData.get('immediateActions') || undefined,
    investigatorId:   formData.get('investigatorId')   || undefined,
  }

  const parsed = IncidentCreateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  let incidentId: string

  try {
    const incident = await createIncident(parsed.data, user.organizationId, user.id)
    incidentId = incident.id

    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'CREATE',
      entityType:     'Incident',
      entityId:       incident.id,
      changes: {
        code:     incident.code,
        severity: incident.severity,
        type:     incident.type,
      },
    })
  } catch (error) {
    return { error: 'Erro ao criar incidente. Tente novamente.' }
  }

  revalidatePath('/incidents')
  redirect(`/incidents/${incidentId}`)
}

export async function updateIncidentAction(id: string, formData: FormData) {
  const user = await getCurrentUser()
  assertCan(user.role, 'update', 'incidents')

  const raw = {
    title:            formData.get('title')            || undefined,
    description:      formData.get('description')      || undefined,
    occurredAt:       formData.get('occurredAt')       || undefined,
    location:         formData.get('location')         || undefined,
    type:             formData.get('type')             || undefined,
    severity:         formData.get('severity')         || undefined,
    status:           formData.get('status')           || undefined,
    immediateActions: formData.get('immediateActions') || undefined,
    rootCause:        formData.get('rootCause')        || undefined,
    investigatorId:   formData.get('investigatorId')   || undefined,
  }

  const parsed = IncidentUpdateSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }
  }

  try {
    await updateIncident(id, user.organizationId, parsed.data)

    await logAction({
      organizationId: user.organizationId,
      userId:         user.id,
      action:         'STATUS_CHANGE',
      entityType:     'Incident',
      entityId:       id,
      changes: {
        status:    parsed.data.status,
        rootCause: !!parsed.data.rootCause,
      },
    })
    
  } catch (error) {
    return { error: 'Erro ao actualizar incidente.' }
  }

  revalidatePath('/incidents')
  revalidatePath(`/incidents/${id}`)
  return { success: true }
}

export async function deleteIncidentAction(id: string) {
  const user = await getCurrentUser()
  assertCan(user.role, 'delete', 'incidents')

  try {
    await deleteIncident(id, user.organizationId)
  } catch (error) {
    return { error: 'Erro ao apagar incidente.' }
  }

  revalidatePath('/incidents')
  redirect('/incidents')
}