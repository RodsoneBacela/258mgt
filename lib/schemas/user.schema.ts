// lib/schemas/user.schema.ts
import { z } from 'zod'

export const UserCreateSchema = z.object({
  name:     z.string().min(2, 'Nome obrigatório'),
  email:    z.string().email('Email inválido'),
  password: z.string().min(8, 'Password mínimo 8 caracteres'),
  role:     z.enum(['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR']),
})

export const UserUpdateSchema = z.object({
  name:  z.string().min(2).optional(),
  email: z.string().email().optional(),
  role:  z.enum(['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR']).optional(),
})

export const UserPasswordSchema = z.object({
  password:        z.string().min(8, 'Password mínimo 8 caracteres'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords não coincidem',
  path:    ['confirmPassword'],
})

export type UserCreateInput   = z.infer<typeof UserCreateSchema>
export type UserUpdateInput   = z.infer<typeof UserUpdateSchema>
export type UserPasswordInput = z.infer<typeof UserPasswordSchema>

export const ROLE_LABELS = {
  ADMIN:          'Administrador',
  SST_TECHNICIAN: 'Técnico SST',
  SUPERVISOR:     'Supervisor',
} as const

export const ROLE_COLORS: Record<string, { bg: string; color: string }> = {
  ADMIN:          { bg: '#2A2622', color: '#E8DCC8' },
  SST_TECHNICIAN: { bg: '#4A5240', color: '#F5EFE4' },
  SUPERVISOR:     { bg: '#E8DCC8', color: '#5C4A32' },
}