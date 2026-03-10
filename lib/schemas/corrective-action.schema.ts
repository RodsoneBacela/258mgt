// lib/schemas/corrective-action.schema.ts
import { z } from 'zod'

export const CorrectiveActionCreateSchema = z.object({
  description:   z.string().min(10, 'Descrição obrigatória'),
  type:          z.enum(['CORRECTIVE', 'PREVENTIVE', 'IMPROVEMENT']),
  responsibleId: z.string().min(1, 'Responsável obrigatório'),
  dueDate:       z.string().min(1, 'Prazo obrigatório'),
})

export const CorrectiveActionUpdateSchema = z.object({
  status:        z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED', 'OVERDUE']).optional(),
  evidence:      z.string().optional(),
  effectiveness: z.enum(['EFFECTIVE', 'PARTIALLY', 'INEFFECTIVE']).optional(),
  completedAt:   z.string().optional(),
})

export type CorrectiveActionCreateInput = z.infer<typeof CorrectiveActionCreateSchema>
export type CorrectiveActionUpdateInput = z.infer<typeof CorrectiveActionUpdateSchema>

export const ACTION_TYPE_LABELS = {
  CORRECTIVE:  'Corretiva',
  PREVENTIVE:  'Preventiva',
  IMPROVEMENT: 'Melhoria',
} as const

export const ACTION_STATUS_LABELS = {
  PLANNED:     'Planeada',
  IN_PROGRESS: 'Em Curso',
  COMPLETED:   'Concluída',
  VERIFIED:    'Verificada',
  OVERDUE:     'Atrasada',
} as const

export const ACTION_EFFECTIVENESS_LABELS = {
  EFFECTIVE:   'Eficaz',
  PARTIALLY:   'Parcialmente Eficaz',
  INEFFECTIVE: 'Ineficaz',
} as const

export const ACTION_STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  PLANNED:     { bg: '#E8DCC8', color: '#5C4A32' },
  IN_PROGRESS: { bg: '#E8D48C', color: '#3A2A00' },
  COMPLETED:   { bg: '#C8D8B0', color: '#2A3A1A' },
  VERIFIED:    { bg: '#C8D8B0', color: '#2A3A1A' },
  OVERDUE:     { bg: '#A85040', color: '#F5EFE4' },
}