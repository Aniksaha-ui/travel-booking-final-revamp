import { clsx } from 'clsx'

/** White card with a title row; the building block for charts and summaries. */
export function DashboardSection({ title, description, icon, action, children, className = '', bodyClassName = '' }) {
  return (
    <section
      className={clsx(
        'flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm',
        className,
      )}
    >
      {title || action ? (
        <header className="flex min-h-[3.25rem] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {icon ? (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-50 [&_svg]:h-4 [&_svg]:w-4">
                {icon}
              </span>
            ) : null}
            <div className="min-w-0">
              <h3 className="break-words text-sm font-semibold text-slate-900">{title}</h3>
              {description ? <p className="text-xs text-slate-500">{description}</p> : null}
            </div>
          </div>
          {action ? <div className="flex max-w-full shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
        </header>
      ) : null}
      <div className={clsx('min-w-0 flex-1', bodyClassName)}>{children}</div>
    </section>
  )
}

/** Small rounded chip for section header context ("Page 1 of 4", "12 matched"). */
export function SectionChip({ children, className }) {
  return (
    <span
      className={clsx(
        'rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600',
        className,
      )}
    >
      {children}
    </span>
  )
}
