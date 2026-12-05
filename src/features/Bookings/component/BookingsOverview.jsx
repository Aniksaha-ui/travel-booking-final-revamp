import { CalendarClock, CheckCircle2, Ticket, UsersRound } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'

export function BookingsOverview({ isLoading, summary }) {
  const metricItems = [
    {
      icon: Ticket,
      label: 'Bookings on Page',
      tone: 'blue',
      value: summary.totalBookingsLabel,
    },
    {
      icon: UsersRound,
      label: 'Customers',
      tone: 'emerald',
      value: summary.totalCustomersLabel,
    },
    {
      icon: CalendarClock,
      label: 'Assigned Seats',
      tone: 'cyan',
      value: summary.totalSeatsLabel,
    },
    {
      icon: CheckCircle2,
      label: 'Confirmed',
      tone: 'amber',
      value: summary.confirmedBookingsLabel,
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
        title="Booking Mix on Current Page"
        icon={<Ticket size={16} className="text-primary-600" />}
        action={
          <span className="rounded-full border border-primary-200 bg-primary-50 px-2.5 py-1 text-[11px] font-bold text-primary-600">
            Top Type: {isLoading ? 'Loading...' : summary.topTypeLabel}
          </span>
        }
        bodyClassName="border-t border-slate-200 p-4 sm:p-5"
      >
        {isLoading ? (
          <div className="flex min-h-[240px] items-center justify-center text-sm font-semibold text-slate-500">
            Loading booking overview...
          </div>
        ) : summary.totalBookings ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <div className="space-y-3.5">
              {summary.typeBreakdown.map((item) => (
                <article key={item.key} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="truncate text-sm font-semibold text-slate-900">{item.label}</span>
                    </div>
                    <span className="shrink-0 text-sm font-bold tabular-nums text-slate-700">{item.totalLabel}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-2 rounded-full" style={{ backgroundColor: item.color, width: item.width }} />
                  </div>
                </article>
              ))}
            </div>

            <div className="space-y-4">
              <article className="rounded-lg border border-slate-200 bg-white p-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">Latest Booking</span>
                <p className="mt-3 text-lg font-bold text-slate-900">{summary.latestBookingLabel}</p>
              </article>

              <article className="rounded-lg border border-slate-200 bg-white p-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  Payment Status Snapshot
                </span>
                <div className="mt-4 grid gap-3">
                  {summary.statusBreakdown.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5"
                    >
                      <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                      <span className="text-sm font-bold text-slate-700">{item.totalLabel}</span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[240px] items-center justify-center text-sm font-semibold text-slate-500">
            No bookings found for the current selection.
          </div>
        )}
      </DashboardSection>
    </>
  )
}
