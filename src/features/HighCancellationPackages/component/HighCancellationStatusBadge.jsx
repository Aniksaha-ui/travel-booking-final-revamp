const toneClassNames = {
  danger: 'border-rose-200 bg-rose-50 text-rose-600',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-600',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
}

export function HighCancellationStatusBadge({ label, severity }) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${toneClassNames[severity]}`}>
      {label}
    </span>
  )
}
