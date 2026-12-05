import { AlertTriangle, BarChart3, CalendarRange, Users } from 'lucide-react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'
import { buildLowOccupancyMetrics } from '../utils/lowOccupancyReportUtils'

function OccupancyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null
  }

  const row = payload[0]?.payload

  return (
    <div className="min-w-[180px] rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xl">
      <p className="mb-3 font-bold text-slate-900">{row?.tripName ?? label}</p>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Occupancy</span>
          <span className="font-semibold text-slate-900">{row?.occupancyRateLabel ?? '0%'}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Open Seats</span>
          <span className="font-semibold text-slate-900">{row?.openSeatsLabel ?? '0'}</span>
        </div>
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

export function LowOccupancyReportOverview({ isLoading, rows }) {
  const metrics = useMemo(() => buildLowOccupancyMetrics(rows), [rows])

  const summaryItems = [
    {
      icon: AlertTriangle,
      label: 'Flagged Trips',
      tone: 'amber',
      value: metrics.flaggedTripsLabel,
    },
    {
      icon: Users,
      label: 'Open Seats',
      tone: 'blue',
      value: metrics.openSeatVolumeLabel,
    },
    {
      icon: BarChart3,
      label: 'Average Occupancy',
      tone: 'emerald',
      value: metrics.averageOccupancyLabel,
    },
    {
      icon: CalendarRange,
      label: 'Booked Seats',
      tone: 'cyan',
      value: metrics.totalBookedSeatsLabel,
    },
  ]

  return (
    <>
      <MetricGrid>
        {summaryItems.map((item) => (
          <DashboardMetricCard
            key={item.label}
            icon={item.icon}
            label={item.label}
            tone={item.tone}
            value={item.value}
          />
        ))}
      </MetricGrid>

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.95fr)]">
        <DashboardSection
          title="Occupancy Rate by Trip"
          icon={<BarChart3 size={16} className="text-primary-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              {metrics.chartItems.length} upcoming trips
            </span>
          }
          bodyClassName="border-t border-slate-200 p-5"
        >
          {isLoading ? (
            <EmptyState message="Loading low occupancy analysis..." />
          ) : metrics.chartItems.length ? (
            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics.chartItems}
                  layout="vertical"
                  margin={{ top: 8, right: 18, left: 12, bottom: 0 }}
                >
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickFormatter={(value) => `${value}%`}
                    tickLine={false}
                    type="number"
                  />
                  <YAxis
                    axisLine={false}
                    dataKey="shortLabel"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickLine={false}
                    type="category"
                    width={110}
                  />
                  <Tooltip cursor={{ fill: 'rgb(15 23 42 / 0.04)' }} content={<OccupancyTooltip />} />
                  <Bar dataKey="occupancyRate" radius={[0, 8, 8, 0]} maxBarSize={22}>
                    {metrics.chartItems.map((item) => (
                      <Cell
                        key={item.id}
                        fill={
                          item.severity === 'critical' ? '#dc2626' : item.severity === 'warning' ? '#d97706' : '#6c93ce'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No low occupancy trips are currently identified." />
          )}
        </DashboardSection>

        <DashboardSection
          title="Action Snapshot"
          icon={<AlertTriangle size={16} className="text-amber-700" />}
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            <EmptyState message="Preparing occupancy watchlist..." />
          ) : (
            <div className="divide-y divide-slate-100">
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Worst Occupancy</p>
                <p className="mt-2 text-sm font-semibold text-rose-600">{metrics.worstTripLabel}</p>
              </article>
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Nearest Departure</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{metrics.nearestDepartureLabel}</p>
              </article>
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Open Seat Volume</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{metrics.openSeatVolumeLabel}</p>
              </article>
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Tracked Capacity</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{metrics.totalCapacityLabel}</p>
              </article>
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
