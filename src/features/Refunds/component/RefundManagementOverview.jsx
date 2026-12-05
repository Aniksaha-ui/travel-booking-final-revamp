import { CheckCheck, Clock3, RefreshCcw, Wallet } from 'lucide-react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'
import { buildRefundMetrics } from '../utils/refundUtils'

const snapshotToneClassNames = {
  negative: 'text-amber-700',
  neutral: 'text-slate-900',
  positive: 'text-emerald-600',
}

function renderStatusTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null
  }

  const entry = payload[0]?.payload

  return (
    <div className="min-w-[180px] rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xl">
      <p className="mb-3 font-bold text-slate-900">{label}</p>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Requests</span>
          <span className="font-semibold text-slate-900">{entry?.total ?? 0}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-600">Amount</span>
          <span className="font-semibold text-slate-900">{entry?.amountLabel ?? 'BDT 0'}</span>
        </div>
      </div>
    </div>
  )
}

function renderEmptyState(message) {
  return (
    <div className="flex min-h-[220px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

export function RefundManagementOverview({ isLoading, pagination, refunds }) {
  const metrics = useMemo(() => buildRefundMetrics(refunds), [refunds])

  const summaryItems = [
    {
      icon: RefreshCcw,
      label: 'Refunds in View',
      tone: 'blue',
      value: metrics.totalRefundsLabel,
    },
    {
      icon: Clock3,
      label: 'Pending Payouts',
      tone: 'amber',
      value: metrics.pendingCountLabel,
    },
    {
      icon: CheckCheck,
      label: 'Disbursed',
      tone: 'emerald',
      value: metrics.disbursedCountLabel,
    },
    {
      icon: Wallet,
      label: 'Amount in View',
      tone: 'cyan',
      value: metrics.totalAmountLabel,
    },
  ]

  const snapshotItems = [
    {
      eyebrow: 'Average Refund',
      tone: 'neutral',
      value: metrics.averageAmountLabel,
    },
    {
      eyebrow: 'Largest Refund',
      tone: 'positive',
      value: metrics.largestRefundLabel,
    },
    {
      eyebrow: 'Top Refund Reason',
      tone: 'neutral',
      value: metrics.topReasonLabel,
    },
    {
      eyebrow: 'Pending Exposure',
      tone: metrics.pendingAmount > 0 ? 'negative' : 'neutral',
      value: metrics.pendingAmountLabel,
    },
    {
      eyebrow: 'Cleared Amount',
      tone: 'positive',
      value: metrics.disbursedAmountLabel,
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
          title="Disbursement Distribution"
          icon={<RefreshCcw size={16} className="text-primary-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              Page {pagination?.currentPage ?? 1} of {pagination?.lastPage ?? 1}
            </span>
          }
          bodyClassName="border-t border-slate-200 p-5"
        >
          {isLoading ? (
            renderEmptyState('Loading refund summary...')
          ) : metrics.totalRefunds ? (
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.chartItems} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                  <XAxis axisLine={false} dataKey="key" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    tickLine={false}
                    width={36}
                  />
                  <Tooltip cursor={{ fill: 'rgb(15 23 42 / 0.04)' }} content={renderStatusTooltip} />
                  <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                    {metrics.chartItems.map((item) => (
                      <Cell key={item.key} fill={item.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            renderEmptyState('No refund requests are available for this page.')
          )}
        </DashboardSection>

        <DashboardSection
          title="Finance Snapshot"
          icon={<Wallet size={16} className="text-emerald-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              {pagination?.total ?? 0} matched
            </span>
          }
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            renderEmptyState('Preparing the latest payout snapshot...')
          ) : (
            <div className="divide-y divide-slate-100">
              {snapshotItems.map((item) => (
                <article key={item.eyebrow} className="px-5 py-4">
                  <p className="text-[11px] font-bold uppercase text-primary-600">{item.eyebrow}</p>
                  <p className={`mt-2 text-sm font-semibold ${snapshotToneClassNames[item.tone]}`}>{item.value}</p>
                </article>
              ))}
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
