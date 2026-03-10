// lib/repositories/user.repository.ts
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import type { UserCreateInput, UserUpdateInput } from '@/lib/schemas/user.schema'

export type UserFilters = {
  organizationId: string
  role?:          string
  isActive?:      boolean
  search?:        string
}

export async function findAllUsers(filters: UserFilters) {
  const { organizationId, role, isActive, search } = filters

  return prisma.user.findMany({
    where: {
      organizationId,
      ...(role     !== undefined && role     !== '' && { role:     role as any }),
      ...(isActive !== undefined                    && { isActive: isActive }),
      ...(search   && {
        OR: [
          { name:  { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
    select: {
      id:          true,
      name:        true,
      email:       true,
      role:        true,
      isActive:    true,
      lastLoginAt: true,
      createdAt:   true,
      _count: {
        select: {
          reportedIncidents:  true,
          responsibleRisks:   true,
          responsibleNcrs:    true,
        },
      },
    },
  })
}

export async function findUserById(id: string, organizationId: string) {
  return prisma.user.findFirst({
    where: { id, organizationId },
    select: {
      id:          true,
      name:        true,
      email:       true,
      role:        true,
      isActive:    true,
      lastLoginAt: true,
      createdAt:   true,
      updatedAt:   true,
      _count: {
        select: {
          reportedIncidents:    true,
          responsibleRisks:     true,
          responsibleNcrs:      true,
          responsibleActions:   true,
          conductedAudits:      true,
        },
      },
    },
  })
}

export async function createUser(
  organizationId: string,
  data:           UserCreateInput,
) {
  const exists = await prisma.user.findFirst({
    where: { email: data.email },
  })
  if (exists) throw new Error('Email já está em uso')

  const passwordHash = await bcrypt.hash(data.password, 12)

  return prisma.user.create({
    data: {
      organizationId,
      name:         data.name,
      email:        data.email.toLowerCase(),
      passwordHash,
      role:         data.role,
    },
  })
}

export async function updateUser(
  id:             string,
  organizationId: string,
  data:           UserUpdateInput,
) {
  if (data.email) {
    const exists = await prisma.user.findFirst({
      where: { email: data.email, NOT: { id } },
    })
    if (exists) throw new Error('Email já está em uso')
  }

  return prisma.user.update({
    where: { id },
    data: {
      ...(data.name  && { name:  data.name }),
      ...(data.email && { email: data.email.toLowerCase() }),
      ...(data.role  && { role:  data.role as any }),
    },
  })
}

export async function toggleUserActive(id: string, organizationId: string) {
  const user = await prisma.user.findFirst({ where: { id, organizationId } })
  if (!user) throw new Error('Utilizador não encontrado')

  return prisma.user.update({
    where: { id },
    data:  { isActive: !user.isActive },
  })
}

export async function resetUserPassword(
  id:             string,
  organizationId: string,
  newPassword:    string,
) {
  const passwordHash = await bcrypt.hash(newPassword, 12)
  return prisma.user.update({
    where: { id },
    data:  { passwordHash },
  })
}