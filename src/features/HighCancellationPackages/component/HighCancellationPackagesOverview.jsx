import { AlertTriangle, BarChart3, Package, RefreshCcw, XCircle } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'

function CancellationTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 shadow-lg">
      <p className="mb-2">{label}</p>
      {payload.map((item) => (
        <div key={item.dataKey} className="flex min-w-[180px] justify-between gap-4">
          <span className="text-slate-500">{item.name}</span>
          <span>{item.value}</span>
        </div>
      ))}
    </div>
  )
}

export function HighCancellationPackagesOverview({ isLoading, rows, summary }) {
  const metricItems = [
    {
      icon: Package,
      label: 'Packages',
      tone: 'blue',
      value: summary.totalPackagesLabel,
    },
    {
      icon: BarChart3,
      label: 'Total Bookings',
      tone: 'emerald',
      value: summary.totalBookingsLabel,
    },
    {
      icon: XCircle,
      label: 'Cancellations',
      tone: 'amber',
      value: summary.totalCancellationsLabel,
    },
    {
      icon: RefreshCcw,
      label: 'Average Rate',
      tone: 'cyan',
      value: summary.averageCancellationRateLabel,
    },
  ]

  return (
    <>
      <MetricGrid>
        {metricItems.map((item) => (
          <DashboardMetricCard
            key={item.label}
            icon={item.icon}
            label={item.label}
            tone={item.tone}
            value={isLoading ? '...' : item.value}
          />
        ))}
      </MetricGrid>

      <DashboardSection
        className="mb-6"
        title="Bookings vs Cancellations by Package"
        icon={<AlertTriangle size={16} className="text-amber-700" />}
        action={
          <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-600">
            Highest: {isLoading ? 'Loading...' : summary.highestRiskLabel}
          </span>
        }
        bodyClassName="border-t border-slate-200 p-5"
      >
        {isLoading ? (
          <div className="flex min-h-[360px] items-center justify-center text-sm font-semibold text-slate-500">
            Loading cancellation analysis...
          </div>
        ) : rows.length ? (
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 20, right: 24, left: 12, bottom: 8 }}>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="packageName"
                  hide={rows.length > 5}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgb(15 23 42 / 0.04)' }} content={<CancellationTooltip />} />
                <Bar dataKey="totalBookings" name="Total Bookings" fill="#6c93ce" radius={[6, 6, 0, 0]} />
                <Bar dataKey="cancelledCount" name="Cancelled" fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex min-h-[360px] items-center justify-center text-sm font-semibold text-slate-500">
            No high cancellation data found.
          </div>
        )}
      </DashboardSection>
    </>
  )
}
