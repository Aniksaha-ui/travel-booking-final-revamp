import { Search } from 'lucide-react'
import { clsx } from 'clsx'

/** Neutral "nothing here" placeholder for tables, charts, and panels. */
export function EmptyState({
  title = 'No data found',
  subtitle = 'Try adjusting your filters',
  icon: Icon = Search,
  action,
  className,
}) {
  return (
    <div className={clsx('flex flex-col items-center justify-center px-4 py-12 text-center', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50">
        <Icon className="h-6 w-6 text-slate-300" strokeWidth={1.5} />
      </div>
      <h3 className="mb-1 text-sm font-semibold text-slate-900">{title}</h3>
      {subtitle ? <p className="max-w-sm text-xs text-slate-500">{subtitle}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
