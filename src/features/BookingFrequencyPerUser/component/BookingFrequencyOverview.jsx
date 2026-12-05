import { Activity, CalendarClock, Clock3, RefreshCcw, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'

function FrequencyTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  const item = payload[0]?.payload

  return (
    <div className="min-w-[200px] rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xl">
      <p className="mb-2 font-bold text-slate-900">{item?.customerName}</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-slate-600">Bookings</span>
        <span className="font-semibold text-slate-900">{item?.bookingCountLabel ?? '0'}</span>
      </div>
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

export function BookingFrequencyOverview({ isLoading, summary }) {
  const metricItems = [
    {
      icon: RefreshCcw,
      label: 'Total Bookings',
      tone: 'emerald',
      value: summary.totalBookingsLabel,
    },
    {
      icon: Activity,
      label: 'Top Customer',
      tone: 'amber',
      value: summary.topCustomerLabel,
    },
    {
      icon: Users,
      label: 'Customers in View',
      tone: 'blue',
      value: summary.totalCustomersLabel,
    },
    {
      icon: Clock3,
      label: 'Average Bookings',
      tone: 'cyan',
      value: summary.averageBookingsLabel,
    },
  ]

  return (
    <>
      <MetricGrid aria-label="Booking frequency summary">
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

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)] mt-4">
        <DashboardSection
          title="Top Booking Frequency"
          icon={<Activity size={16} className="text-emerald-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              Top {summary.chartItems.length || 0}
            </span>
          }
          className="min-w-0"
          bodyClassName="border-t border-slate-200 p-5"
        >
          {isLoading ? (
            <EmptyState message="Loading booking frequency..." />
          ) : summary.chartItems.length ? (
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.chartItems}
                  layout="vertical"
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    width={120}
                  />
                  <Tooltip cursor={{ fill: 'rgb(15 23 42 / 0.04)' }} content={<FrequencyTooltip />} />
                  <Bar dataKey="bookingCount" name="Bookings" fill="#059669" radius={[0, 8, 8, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No booking frequency data is available." />
          )}
        </DashboardSection>

        <DashboardSection
          title="Activity Span"
          icon={<CalendarClock size={16} className="text-cyan-600" />}
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            <EmptyState message="Preparing customer activity span..." />
          ) : (
            <div className="divide-y divide-slate-100">
              <div className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary-600">
                  Longest Active Customer
                </p>
                <p className="mt-2 text-base font-bold text-slate-900">{summary.longestActiveCustomerLabel}</p>
              </div>
              <div className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary-600">Total Active Days</p>
                <p className="mt-2 text-base font-bold text-slate-900">{summary.totalActiveDaysLabel}</p>
              </div>
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
