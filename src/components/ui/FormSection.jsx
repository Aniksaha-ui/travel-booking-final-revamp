import { clsx } from 'clsx'

/** Titled white card used to group related form fields or previews. */
export function FormSection({ title, description, icon: Icon, actions, children, className, bodyClassName }) {
  return (
    <section className={clsx('card overflow-hidden', className)}>
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
          <div className="flex min-w-0 gap-3">
            {Icon ? (
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-600">
                <Icon className="h-[18px] w-[18px]" />
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
              {description ? <p className="mt-0.5 text-sm text-slate-500">{description}</p> : null}
            </div>
          </div>
          {actions}
        </header>
      ) : null}
      <div className={clsx('p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

/** Read-only label/value tile for live previews and summaries. */
export function PreviewField({ label, children, className }) {
  return (
    <div className={clsx('rounded-xl border border-slate-200 bg-slate-50 px-4 py-3', className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-700">{label}</p>
      <div className="mt-1.5 text-sm font-semibold text-slate-900">{children}</div>
    </div>
  )
}

/** Sticky-free footer row for form actions inside a FormSection. */
export function FormActions({ children, className }) {
  return (
    <div
      className={clsx('mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-5', className)}
    >
      {children}
    </div>
  )
}
