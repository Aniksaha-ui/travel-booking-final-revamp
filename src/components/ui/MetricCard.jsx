import { clsx } from 'clsx'

const TONE_CLASSES = {
  blue: 'bg-primary-50 text-primary-600',
  primary: 'bg-primary-50 text-primary-600',
  cyan: 'bg-cyan-50 text-cyan-600',
  green: 'bg-emerald-50 text-emerald-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  red: 'bg-rose-50 text-rose-600',
  purple: 'bg-violet-50 text-violet-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-slate-100 text-slate-600',
}

const BORDER_CLASSES = {
  blue: 'border-blue-100',
  primary: 'border-blue-100',
  cyan: 'border-cyan-100',
  green: 'border-emerald-100',
  emerald: 'border-emerald-100',
  amber: 'border-amber-100',
  rose: 'border-rose-100',
  red: 'border-rose-100',
  purple: 'border-violet-100',
  violet: 'border-violet-100',
  slate: 'border-slate-200',
}

/**
 * KPI tile: uppercase label, large value, optional icon chip and hint.
 * Matches the Life Dashboard MetricCard and adds a tone-tinted icon.
 */
export function MetricCard({
  title,
  label,
  value,
  icon: Icon,
  tone = 'blue',
  hint,
  isLoading = false,
  onClick,
  className,
  valueClassName,
}) {
  const heading = title ?? label
  const interactive = typeof onClick === 'function'
  const Tag = interactive ? 'button' : 'article'

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      onClick={onClick}
      className={clsx(
        'metric-card-container flex min-w-0 items-start justify-between gap-3 rounded-xl border bg-white p-4 text-left shadow-sm transition-all',
        BORDER_CLASSES[tone] ?? 'border-slate-200',
        interactive && 'cursor-pointer hover:border-slate-300 hover:shadow-md',
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{heading}</p>
        {isLoading ? (
          <div className="mt-2 h-7 w-24 animate-pulse rounded-md bg-slate-200" />
        ) : (
          <p
            className={clsx(
              'metric-card-value mt-2 break-words text-xl font-bold leading-tight text-slate-900 2xl:text-2xl',
              valueClassName,
            )}
          >
            {value}
          </p>
        )}
        {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      </div>
      {Icon ? (
        <span
          className={clsx(
            'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
            TONE_CLASSES[tone] ?? TONE_CLASSES.blue,
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={2.1} />
        </span>
      ) : null}
    </Tag>
  )
}

/** Responsive KPI grid: swipeable row on phones, 2 → 4 columns on larger screens. */
export function MetricGrid({ children, className, columns = 4, ...props }) {
  return (
    <section
      {...props}
      className={clsx(
        'app-metrics-grid overview-scroll grid gap-3 sm:grid-cols-2',
        columns === 3 && 'xl:grid-cols-3',
        columns === 4 && 'xl:grid-cols-4',
        columns === 5 && 'xl:grid-cols-5',
        columns === 6 && 'xl:grid-cols-3 2xl:grid-cols-6',
        className,
      )}
    >
      {children}
    </section>
  )
}
