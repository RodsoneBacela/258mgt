// lib/schemas/incident.schema.ts
import { z } from 'zod'

export const IncidentCreateSchema = z.object({
  title:            z.string().min(3, 'Título obrigatório').max(200),
  description:      z.string().min(10, 'Descrição obrigatória'),
  occurredAt:       z.string().min(1, 'Data obrigatória'),
  location:         z.string().min(2, 'Local obrigatório').max(200),
  type:             z.enum(['ACCIDENT', 'NEAR_MISS', 'UNSAFE_ACT', 'UNSAFE_CONDITION']),
  severity:         z.enum(['FATAL', 'SERIOUS', 'MODERATE', 'MINOR']),
  immediateActions: z.string().optional(),
  investigatorId:   z.string().optional(),
})

export const IncidentUpdateSchema = IncidentCreateSchema.partial().extend({
  status:    z.enum(['OPEN', 'INVESTIGATING', 'CLOSED']).optional(),
  rootCause: z.string().optional(),
})

export type IncidentCreateInput = z.infer<typeof IncidentCreateSchema>
export type IncidentUpdateInput = z.infer<typeof IncidentUpdateSchema>

// Labels para UI — DRY
export const INCIDENT_TYPE_LABELS = {
  ACCIDENT:         'Acidente',
  NEAR_MISS:        'Quase Acidente',
  UNSAFE_ACT:       'Ato Inseguro',
  UNSAFE_CONDITION: 'Condição Insegura',
} as const

export const INCIDENT_SEVERITY_LABELS = {
  FATAL:    'Fatal',
  SERIOUS:  'Grave',
  MODERATE: 'Moderado',
  MINOR:    'Leve',
} as const

export const INCIDENT_STATUS_LABELS = {
  OPEN:          'Aberto',
  INVESTIGATING: 'Investigando',
  CLOSED:        'Fechado',
} as const