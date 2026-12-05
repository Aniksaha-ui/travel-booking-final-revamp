import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'

const ICON_TONES = {
  primary: 'bg-primary-600 shadow-primary-600/20',
  warning: 'bg-amber-500 shadow-amber-500/20',
  danger: 'bg-rose-600 shadow-rose-600/20',
  success: 'bg-emerald-600 shadow-emerald-600/20',
}

const META_TONES = {
  primary: 'border-primary-100 text-primary-700',
  neutral: 'border-slate-200 text-slate-700',
  warning: 'border-amber-200 text-amber-700',
  success: 'border-emerald-200 text-emerald-700',
}

/** Text link that sits above a page title ("← Back to Reports"). */
export function PageBackLink({ to, state, children = 'Back' }) {
  return (
    <Link
      to={to}
      state={state}
      className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 transition hover:text-primary-800"
    >
      <ArrowLeft className="h-4 w-4" />
      {children}
    </Link>
  )
}

/**
 * Hero header shared by every page: optional back link, icon, eyebrow, title,
 * description, a meta badge and right-aligned actions.
 */
export function PageHeader({
  icon: Icon,
  tone = 'primary',
  eyebrow,
  title,
  description,
  actions,
  meta,
  back,
  backTo,
  backLabel = 'Back',
  children,
  className,
}) {
  return (
    <header className={clsx('app-page-header', className)}>
      {back ?? (backTo ? <PageBackLink to={backTo}>{backLabel}</PageBackLink> : null)}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3.5">
          {Icon ? (
            <span
              className={clsx(
                'hidden h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-lg sm:grid',
                ICON_TONES[tone] ?? ICON_TONES.primary,
              )}
            >
              <Icon className="h-5 w-5" />
            </span>
          ) : null}
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-700">{eyebrow}</p>
            ) : null}
            <h1 className={clsx('break-words font-bold tracking-tight text-slate-900', eyebrow && 'mt-1')}>{title}</h1>
            {description ? <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">{description}</p> : null}
          </div>
        </div>
        {actions || meta ? (
          <div className="app-page-actions flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            {meta}
            {actions}
          </div>
        ) : null}
      </div>
      {children ? <div className="mt-4">{children}</div> : null}
    </header>
  )
}

/** Small pill for header context such as "12 pending" or "Page 2 of 5". */
export function PageHeaderMeta({ icon: Icon, tone = 'primary', children, className }) {
  return (
    <span
      className={clsx(
        'inline-flex min-h-10 max-w-full items-center gap-2 rounded-xl border bg-white/90 px-3 py-1.5 text-sm font-semibold shadow-sm',
        META_TONES[tone] ?? META_TONES.primary,
        className,
      )}
    >
      {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
      <span className="min-w-0 truncate">{children}</span>
    </span>
  )
}
