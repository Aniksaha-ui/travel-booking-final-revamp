import { TrendingDown } from 'lucide-react'

export function LowPerformingPackageStatusBadge({ label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
      <TrendingDown size={13} />
      {label}
    </span>
  )
}
