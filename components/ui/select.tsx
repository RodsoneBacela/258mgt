// components/ui/select.tsx
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?:   string
  error?:   string
  options:  { value: string; label: string }[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className, id, ...props }, ref) => {
    const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-[10px] font-mono font-bold uppercase tracking-widest text-(--iron)"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'border border-(--line) bg-white rounded-sm px-3 py-2.5',
            'text-sm text-(--charcoal) font-mono',
            'outline-none focus:border-(--bark)] transition-colors',
            'disabled:bg-(--parchment) disabled:cursor-not-allowed',
            'appearance-none cursor-pointer',
            error && 'border-(--rust)',
            className
          )}
          {...props}
        >
          <option value="">Selecionar...</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && (
          <span className="text-[10px] font-mono text-(--rust)">{error}</span>
        )}
      </div>
    )
  }
)

Select.displayName = 'Select'