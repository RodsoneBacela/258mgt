// components/ui/card.tsx
import { cn } from '@/lib/utils'

type CardProps = {
  children:  React.ReactNode
  className?: string
  padding?:  'sm' | 'md' | 'lg'
}

const PADDING = { sm: 'p-4', md: 'p-6', lg: 'p-8' }

export function Card({ children, className, padding = 'md' }: CardProps) {
  return (
    <div className={cn(
      'bg-white border border-(--line) rounded-sm',
      PADDING[padding],
      className
    )}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(
      'flex items-center justify-between pb-4 mb-4 border-b border-(--line)',
      className
    )}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h3 className={cn(
      'font-mono text-xs font-bold uppercase tracking-widest text-(--bark)',
      className
    )}>
      {children}
    </h3>
  )
}