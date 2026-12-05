import { clsx } from 'clsx'
import { BADGE_TONES, getStatusTone } from './badgeTones'

/** Rounded status pill (life-dashboard STATUS_BADGE_CLASS). */
export function Badge({ tone = 'neutral', children, className, dot = false }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize',
        BADGE_TONES[tone] ?? BADGE_TONES.neutral,
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

/** Badge whose tone is derived from a status string. */
export function StatusBadge({ status, label, className }) {
  return (
    <Badge tone={getStatusTone(status)} className={className}>
      {label ?? status ?? '—'}
    </Badge>
  )
}
