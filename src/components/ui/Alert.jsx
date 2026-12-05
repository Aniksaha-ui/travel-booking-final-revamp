import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import { clsx } from 'clsx'

const TONES = {
  error: { icon: AlertCircle, className: 'border-rose-200 bg-rose-50 text-rose-800', iconClassName: 'text-rose-600' },
  warning: {
    icon: TriangleAlert,
    className: 'border-amber-200 bg-amber-50 text-amber-800',
    iconClassName: 'text-amber-600',
  },
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconClassName: 'text-emerald-600',
  },
  info: {
    icon: Info,
    className: 'border-primary-200 bg-primary-50 text-primary-800',
    iconClassName: 'text-primary-600',
  },
}

/** Inline banner for request errors and notices. Renders nothing without content. */
export function Alert({ tone = 'error', title, children, action, className }) {
  if (!children && !title) return null

  const style = TONES[tone] ?? TONES.error
  const Icon = style.icon

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={clsx('flex items-start gap-3 rounded-xl border p-3 sm:p-3.5', style.className, className)}
    >
      <Icon className={clsx('mt-0.5 h-5 w-5 shrink-0', style.iconClassName)} />
      <div className="min-w-0 flex-1 text-sm">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={clsx('break-words', title && 'mt-0.5')}>{children}</div> : null}
      </div>
      {action}
    </div>
  )
}
