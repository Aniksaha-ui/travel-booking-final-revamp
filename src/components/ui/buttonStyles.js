import { clsx } from 'clsx'

const VARIANTS = {
  primary: 'bg-primary-600 text-white shadow-sm shadow-primary-600/20 hover:bg-primary-700',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  soft: 'bg-primary-50 text-primary-700 hover:bg-primary-100',
  danger: 'bg-rose-600 text-white shadow-sm hover:bg-rose-700',
  'danger-outline': 'border border-rose-200 bg-white text-rose-600 hover:bg-rose-50',
  success: 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700',
}

const SIZES = {
  sm: 'h-8 gap-1.5 rounded-lg px-3 text-xs',
  md: 'h-10 gap-2 rounded-lg px-4 text-sm',
  lg: 'h-11 gap-2 rounded-lg px-5 text-sm',
  icon: 'h-9 w-9 rounded-lg',
}

export const buttonClassName = ({ variant = 'primary', size = 'md', className } = {}) =>
  clsx(
    'inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant] ?? VARIANTS.primary,
    SIZES[size] ?? SIZES.md,
    className,
  )
