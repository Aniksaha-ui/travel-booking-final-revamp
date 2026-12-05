import { BarChart3, ReceiptText, Ticket, Trophy, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'
import { formatCurrency } from '../utils/customerValueReportUtils'

const compactNumberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  notation: 'compact',
})

const formatCompactValue = (value) => compactNumberFormatter.format(Number(value) || 0)

function TopCustomerTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null
  }

  const item = payload[0]?.payload

  return (
    <div className="min-w-[220px] rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xl">
      <p className="mb-3 font-bold text-slate-900">{item?.customerName}</p>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Net Spent</span>
          <span className="font-semibold text-slate-900">{item?.netSpentLabel ?? 'BDT 0.00'}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Paid</span>
          <span className="font-semibold text-slate-900">{formatCurrency(item?.totalPaid)}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Refunded</span>
          <span className="font-semibold text-slate-900">{formatCurrency(item?.totalRefunded)}</span>
        </div>
      </div>
    </div>
  )
}

function SnapshotRow({ eyebrow, title, tone = 'text-slate-900', value }) {
  return (
    <article className="px-5 py-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-primary-600">{eyebrow}</p>
      <div className="mt-2">
        <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
        <p className={`mt-2 text-lg font-bold ${tone}`}>{value}</p>
      </div>
    </article>
  )
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[220px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

export function CustomerValueOverview({ isLoading, summary }) {
  const metricItems = [
    {
      icon: Wallet,
      label: 'Total Paid',
      tone: 'blue',
      value: summary.totalPaidLabel,
    },
    {
      icon: ReceiptText,
      label: 'Net Spent',
      tone: 'emerald',
      value: summary.totalNetSpentLabel,
    },
    {
      icon: Trophy,
      label: 'Top Customer',
      tone: 'amber',
      value: summary.topCustomerLabel,
    },
    {
      icon: Ticket,
      label: 'Customers in View',
      tone: 'cyan',
      value: summary.totalCustomersLabel,
    },
  ]

  return (
    <>
      <MetricGrid aria-label="Customer value summary">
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

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.75fr)_minmax(320px,0.95fr)] mt-4">
        <DashboardSection
          title="Top Customers by Net Spend"
          icon={<BarChart3 size={16} className="text-cyan-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              Top {summary.chartItems.length || 0} customers
            </span>
          }
          className="min-w-0"
          bodyClassName="border-t border-slate-200 p-5"
        >
          {isLoading ? (
            <EmptyState message="Loading top customer value..." />
          ) : summary.chartItems.length ? (
            <div className="h-[360px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.chartItems}
                  layout="vertical"
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickFormatter={formatCompactValue}
                  />
                  <YAxis
                    type="category"
                    dataKey="shortName"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    width={120}
                  />
                  <Tooltip cursor={{ fill: 'rgb(15 23 42 / 0.04)' }} content={<TopCustomerTooltip />} />
                  <Bar dataKey="netSpent" name="Net Spent" fill="#059669" radius={[0, 8, 8, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="No customer value data is available for this view." />
          )}
        </DashboardSection>

        <DashboardSection
          title="Customer Snapshot"
          icon={<Trophy size={16} className="text-amber-700" />}
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            <EmptyState message="Preparing the latest customer snapshot..." />
          ) : (
            <div className="divide-y divide-slate-100">
              <SnapshotRow
                eyebrow="Top Trip Customer"
                title="Most trip bookings in this view"
                value={summary.topTripCustomerLabel}
              />
              <SnapshotRow
                eyebrow="Top Package Customer"
                title="Most package bookings in this view"
                value={summary.topPackageCustomerLabel}
              />
              <SnapshotRow
                eyebrow="Refund Exposure"
                title="Refund share of total paid"
                tone="text-amber-700"
                value={summary.refundRatioLabel}
              />
              <SnapshotRow
                eyebrow="Average Net Spend"
                title="Average retained spend per customer"
                tone="text-emerald-600"
                value={summary.averageNetSpentLabel}
              />
              <SnapshotRow
                eyebrow="Booking Volume"
                title="Trip and package bookings on this page"
                value={`${summary.totalTripBookingsLabel} trips • ${summary.totalPackageBookingsLabel} packages`}
              />
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
