// actions/users.actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { assertCan } from '@/lib/permissions'
import {
  UserCreateSchema,
  UserUpdateSchema,
  UserPasswordSchema,
} from '@/lib/schemas/user.schema'
import {
  createUser,
  updateUser,
  toggleUserActive,
  resetUserPassword,
} from '@/lib/repositories/user.repository'
import { logAction } from '@/lib/audit-log'

export async function createUserAction(formData: FormData) {
  const user = await getCurrentUser()
  if (user.role !== 'ADMIN') throw new Error('Sem permissão')

  const raw = {
    name:     formData.get('name'),
    email:    formData.get('email'),
    password: formData.get('password'),
    role:     formData.get('role'),
  }

  const parsed = UserCreateSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  let userId: string
  try {
    const created = await createUser(user.organizationId, parsed.data)
    userId = created.id
    await logAction({
        organizationId: user.organizationId,
        userId:         user.id,
        action:         'CREATE',
        entityType:     'User',
        entityId:       created.id,
        changes:        { name: created.name, email: created.email, role: created.role },
        })
  } catch (e: any) {
    return { error: e.message ?? 'Erro ao criar utilizador' }
  }

  revalidatePath('/users')
  redirect(`/users/${userId}`)
}

export async function updateUserAction(id: string, formData: FormData) {
  const user = await getCurrentUser()
  if (user.role !== 'ADMIN') throw new Error('Sem permissão')

  const raw = {
    name:  formData.get('name')  || undefined,
    email: formData.get('email') || undefined,
    role:  formData.get('role')  || undefined,
  }

  const parsed = UserUpdateSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  try {
    await updateUser(id, user.organizationId, parsed.data)
    await logAction({
        organizationId: user.organizationId,
        userId:         user.id,
        action:         'UPDATE',
        entityType:     'User',
        entityId:       id,
        changes:        parsed.data,
        })
  } catch (e: any) {
    return { error: e.message ?? 'Erro ao actualizar' }
  }

  revalidatePath('/users')
  revalidatePath(`/users/${id}`)
  return { success: true }
}

export async function toggleUserActiveAction(id: string) {
  const user = await getCurrentUser()
  if (user.role !== 'ADMIN') throw new Error('Sem permissão')
  if (id === user.id) return { error: 'Não pode desactivar a sua própria conta' }

  try {
    const updated = await toggleUserActive(id, user.organizationId)
    await logAction({
    organizationId: user.organizationId,
    userId:         user.id,
    action:         updated.isActive ? 'ACTIVATE' : 'DEACTIVATE',
    entityType:     'User',
    entityId:       id,
    })
  } catch (e: any) {
    return { error: e.message ?? 'Erro ao actualizar' }
  }

  revalidatePath('/users')
  revalidatePath(`/users/${id}`)
  return { success: true }
}

export async function resetPasswordAction(id: string, formData: FormData) {
  const user = await getCurrentUser()
  if (user.role !== 'ADMIN') throw new Error('Sem permissão')

  const raw = {
    password:        formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  }

  const parsed = UserPasswordSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' }

  try {
    await resetUserPassword(id, user.organizationId, parsed.data.password)
    await logAction({
        organizationId: user.organizationId,
        userId:         user.id,
        action:         'PASSWORD_RESET',
        entityType:     'User',
        entityId:       id,
        })
  } catch (e: any) {
    return { error: e.message ?? 'Erro ao redefinir password' }
  }

  revalidatePath(`/users/${id}`)
  return { success: true }
}