// lib/schemas/risk.schema.ts
import { z } from 'zod'

const probabilityOrSeverity = z
  .string()
  .transform((v) => parseInt(v, 10))
  .refine((v) => v >= 1 && v <= 5, 'Valor deve ser entre 1 e 5')

export const RiskCreateSchema = z.object({
  description:      z.string().min(10, 'Descrição obrigatória'),
  area:             z.string().min(2, 'Área obrigatória').max(150),
  process:          z.string().optional(),
  hazardType:       z.enum(['PHYSICAL', 'CHEMICAL', 'BIOLOGICAL', 'ERGONOMIC', 'MECHANICAL', 'PSYCHOSOCIAL']),
  probability:      probabilityOrSeverity,
  severity:         probabilityOrSeverity,
  existingControls: z.string().optional(),
  responsibleId:    z.string().min(1, 'Responsável obrigatório'),
  reviewDate:       z.string().min(1, 'Data de revisão obrigatória'),
  status:           z.enum(['IDENTIFIED', 'CONTROLLED', 'ACCEPTED', 'ELIMINATED']).optional(),
})

export const RiskUpdateSchema = RiskCreateSchema.partial()

export type RiskCreateInput = z.infer<typeof RiskCreateSchema>
export type RiskUpdateInput = z.infer<typeof RiskUpdateSchema>

export const HAZARD_TYPE_LABELS = {
  PHYSICAL:      'Físico',
  CHEMICAL:      'Químico',
  BIOLOGICAL:    'Biológico',
  ERGONOMIC:     'Ergonómico',
  MECHANICAL:    'Mecânico',
  PSYCHOSOCIAL:  'Psicossocial',
} as const

export const RISK_STATUS_LABELS = {
  IDENTIFIED: 'Identificado',
  CONTROLLED: 'Controlado',
  ACCEPTED:   'Aceite',
  ELIMINATED: 'Eliminado',
} as const