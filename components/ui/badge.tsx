// components/ui/badge.tsx
import { cn } from '@/lib/utils'
import type { RiskLevel, NcrSeverity, ActionStatus, IncidentStatus } from '@prisma/client'

type Variant = 'default' | 'risk-low' | 'risk-medium' | 'risk-high' | 'risk-critical'
  | 'success' | 'warning' | 'danger' | 'neutral'

const VARIANTS: Record<Variant, string> = {
  'default':       'bg-[var(--fog)] text-[var(--slate)]',
  'risk-low':      'bg-[var(--risk-low)] text-[var(--risk-low-text)]',
  'risk-medium':   'bg-[var(--risk-med)] text-[var(--risk-med-text)]',
  'risk-high':     'bg-[var(--risk-high)] text-[var(--risk-high-text)]',
  'risk-critical': 'bg-[var(--risk-crit)] text-[var(--risk-crit-text)]',
  'success':       'bg-[#C8D8B0] text-[#2A3A1A]',
  'warning':       'bg-[#E8D48C] text-[#3A2A00]',
  'danger':        'bg-[#D4896A] text-[#3A1000]',
  'neutral':       'bg-[var(--fog)] text-[var(--iron)]',
}

type BadgeProps = {
  children: React.ReactNode
  variant?: Variant
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm',
      VARIANTS[variant],
      className
    )}>
      {children}
    </span>
  )
}

// Helpers de conversão — mantém lógica de display fora das pages
export function riskLevelBadge(level: RiskLevel) {
  const map: Record<RiskLevel, { label: string; variant: Variant }> = {
    LOW:      { label: 'Baixo',    variant: 'risk-low' },
    MEDIUM:   { label: 'Médio',    variant: 'risk-medium' },
    HIGH:     { label: 'Alto',     variant: 'risk-high' },
    CRITICAL: { label: 'Crítico',  variant: 'risk-critical' },
  }
  return map[level]
}

export function incidentStatusBadge(status: IncidentStatus) {
  const map: Record<IncidentStatus, { label: string; variant: Variant }> = {
    OPEN:          { label: 'Aberto',       variant: 'danger' },
    INVESTIGATING: { label: 'Investigando', variant: 'warning' },
    CLOSED:        { label: 'Fechado',      variant: 'success' },
  }
  return map[status]
}

export function actionStatusBadge(status: ActionStatus) {
  const map: Record<ActionStatus, { label: string; variant: Variant }> = {
    PLANNED:     { label: 'Planeado',   variant: 'neutral' },
    IN_PROGRESS: { label: 'Em curso',   variant: 'warning' },
    COMPLETED:   { label: 'Concluído',  variant: 'success' },
    VERIFIED:    { label: 'Verificado', variant: 'risk-low' },
    OVERDUE:     { label: 'Atrasado',   variant: 'risk-critical' },
  }
  return map[status]
}