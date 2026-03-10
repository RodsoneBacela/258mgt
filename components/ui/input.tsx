// components/ui/input.tsx
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?:   string
  error?:   string
  hint?:    string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[10px] font-mono font-bold uppercase tracking-widest text-(--iron)"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            'border border-(--line) bg-white rounded-sm px-3 py-2.5',
            'text-sm text-(--charcoal) font-mono',
            'outline-none focus:border-(--bark)] transition-colors',
            'placeholder:text-(--iron) placeholder:text-xs',
            'disabled:bg-(--parchment) disabled:cursor-not-allowed',
            error && 'border-(--rust) focus:border-(--rust)',
            className
          )}
          {...props}
        />
        {error && (
          <span className="text-[10px] font-mono text-(--rust)">{error}</span>
        )}
        {hint && !error && (
          <span className="text-[10px] font-mono text-(--iron)">{hint}</span>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'