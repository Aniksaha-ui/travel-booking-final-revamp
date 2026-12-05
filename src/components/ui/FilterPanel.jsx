import { clsx } from 'clsx'

/**
 * White card that hosts filter chips on the left and search/actions on the
 * right, stacking on small screens.
 */
export function FilterPanel({ children, actions, className }) {
  return (
    <section
      className={clsx('app-filter-panel rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4', className)}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
        {actions ? (
          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:justify-end">{actions}</div>
        ) : null}
      </div>
    </section>
  )
}
