// components/ui/page-header.tsx
import { cn } from '@/lib/utils'

type PageHeaderProps = {
  title:       string
  subtitle?:   string
  isoClause?:  string
  actions?:    React.ReactNode
  className?:  string
}

export function PageHeader({ title, subtitle, isoClause, actions, className }: PageHeaderProps) {
  return (
    <div className={cn(
      'flex items-start justify-between pb-6 mb-6 border-b border-(--line)',
      className
    )}>
      <div className="flex flex-col gap-1">
        {isoClause && (
          <span className="font-mono text-[9px] tracking-[3px] uppercase text-(--clay)">
            ISO 45001 · {isoClause}
          </span>
        )}
        <h1 className="font-serif text-2xl text-(--bark) leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs font-mono text-(--iron) mt-0.5">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  )}
