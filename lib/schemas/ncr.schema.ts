// lib/schemas/ncr.schema.ts
import { z } from 'zod'

export const NcrUpdateSchema = z.object({
  status:        z.enum(['OPEN', 'IN_TREATMENT', 'VERIFIED', 'CLOSED']).optional(),
  responsibleId: z.string().optional(),
  dueDate:       z.string().optional(),
})

export const NcrCreateSchema = z.object({
  description:   z.string().min(10, 'Descrição obrigatória'),
  isoClause:     z.string().min(1, 'Cláusula ISO obrigatória'),
  severity:      z.enum(['MAJOR', 'MINOR', 'OBSERVATION']),
  responsibleId: z.string().min(1, 'Responsável obrigatório'),
  dueDate:       z.string().min(1, 'Prazo obrigatório'),
})

export type NcrUpdateInput  = z.infer<typeof NcrUpdateSchema>
export type NcrCreateInput  = z.infer<typeof NcrCreateSchema>

export const NCR_STATUS_LABELS = {
  OPEN:         'Aberta',
  IN_TREATMENT: 'Em Tratamento',
  VERIFIED:     'Verificada',
  CLOSED:       'Fechada',
} as const

export const NCR_SEVERITY_LABELS = {
  MAJOR:       'Maior',
  MINOR:       'Menor',
  OBSERVATION: 'Observação',
} as const

export const NCR_STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  OPEN:         { bg: '#A85040', color: '#F5EFE4' },
  IN_TREATMENT: { bg: '#E8D48C', color: '#3A2A00' },
  VERIFIED:     { bg: '#C8D8B0', color: '#2A3A1A' },
  CLOSED:       { bg: '#D4CFC8', color: '#3D3830' },
}

export const NCR_SEVERITY_COLORS: Record<string, { bg: string; color: string }> = {
  MAJOR:       { bg: '#A85040', color: '#F5EFE4' },
  MINOR:       { bg: '#E8D48C', color: '#3A2A00' },
  OBSERVATION: { bg: '#D4CFC8', color: '#3D3830' },
}