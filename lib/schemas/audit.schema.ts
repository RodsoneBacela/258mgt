// lib/schemas/audit.schema.ts
import { z } from 'zod'

export const AuditCreateSchema = z.object({
  title:       z.string().min(3, 'Título obrigatório').max(200),
  scope:       z.string().min(10, 'Âmbito obrigatório'),
  scheduledAt: z.string().min(1, 'Data obrigatória'),
  auditorId:   z.string().min(1, 'Auditor obrigatório'),
  clauses:     z.array(z.string()).min(1, 'Seleccione pelo menos uma cláusula'),
})

export const AuditItemUpdateSchema = z.object({
  result:   z.enum(['CONFORM', 'NON_CONFORM', 'OBSERVATION', 'NOT_APPLICABLE']),
  evidence: z.string().optional(),
  notes:    z.string().optional(),
})

export const AuditCompleteSchema = z.object({
  summary: z.string().min(10, 'Sumário obrigatório ao concluir auditoria'),
})

export type AuditCreateInput      = z.infer<typeof AuditCreateSchema>
export type AuditItemUpdateInput  = z.infer<typeof AuditItemUpdateSchema>
export type AuditCompleteInput    = z.infer<typeof AuditCompleteSchema>

export const AUDIT_STATUS_LABELS = {
  PLANNED:     'Planeada',
  IN_PROGRESS: 'Em Curso',
  COMPLETED:   'Concluída',
  CANCELLED:   'Cancelada',
} as const

export const AUDIT_ITEM_RESULT_LABELS = {
  CONFORM:        'Conforme',
  NON_CONFORM:    'Não Conforme',
  OBSERVATION:    'Observação',
  NOT_APPLICABLE: 'N/A',
} as const

export const AUDIT_ITEM_RESULT_COLORS = {
  CONFORM:        { bg: '#C8D8B0', color: '#2A3A1A' },
  NON_CONFORM:    { bg: '#A85040', color: '#F5EFE4' },
  OBSERVATION:    { bg: '#E8D48C', color: '#3A2A00' },
  NOT_APPLICABLE: { bg: '#D4CFC8', color: '#3D3830' },
} as const