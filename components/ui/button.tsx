// components/ui/button.tsx
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size    = 'sm' | 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  primary:   'bg-[var(--bark)] hover:bg-[var(--slate)] text-[var(--sand)]',
  secondary: 'bg-[var(--sand)] hover:bg-[var(--fog)] text-[var(--bark)] border border-[var(--line)]',
  ghost:     'bg-transparent hover:bg-[var(--sand)] text-[var(--slate)]',
  danger:    'bg-[var(--rust)] hover:bg-[#7A3B10] text-white',
}

const SIZES: Record<Size, string> = {
  sm: 'text-[10px] px-3 py-1.5 tracking-widest',
  md: 'text-[11px] px-4 py-2.5 tracking-widest',
  lg: 'text-[12px] px-6 py-3 tracking-widest',
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?:    Size
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'primary', size = 'md', loading, className, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-mono font-bold uppercase rounded-sm transition-colors',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          VARIANTS[variant],
          SIZES[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : null}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'