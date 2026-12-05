import { clsx } from 'clsx'

/**
 * Light tooltip card for Recharts. Either pass `rows` ([{ label, value, color }])
 * directly or let it read Recharts' payload with an optional `formatter`.
 */
export function ChartTooltipCard({ title, rows = [], className }) {
  return (
    <div
      className={clsx(
        'min-w-[180px] rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-xs shadow-xl',
        className,
      )}
    >
      {title ? <p className="mb-2 font-semibold text-slate-900">{title}</p> : null}
      <div className="space-y-1.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-slate-500">
              {row.color ? <span className="h-2 w-2 rounded-full" style={{ background: row.color }} /> : null}
              {row.label}
            </span>
            <span className="font-semibold text-slate-900">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ChartTooltip({ active, payload, label, formatter, labelFormatter }) {
  if (!active || !payload?.length) return null

  return (
    <ChartTooltipCard
      title={labelFormatter ? labelFormatter(label, payload) : label}
      rows={payload.map((entry) => ({
        label: entry.name ?? entry.dataKey,
        value: formatter ? formatter(entry.value, entry) : entry.value,
        color: entry.color ?? entry.payload?.fill,
      }))}
    />
  )
}
