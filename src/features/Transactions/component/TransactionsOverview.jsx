import { CheckCircle2, CreditCard, ReceiptText, Wallet } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'

function renderEmptyState(message) {
  return (
    <div className="flex min-h-[220px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

export function TransactionsOverview({ isLoading, metrics, pagination }) {
  const metricItems = [
    {
      icon: ReceiptText,
      label: 'Transactions in View',
      tone: 'blue',
      value: metrics.totalTransactionsLabel,
    },
    {
      icon: Wallet,
      label: 'Gross Amount',
      tone: 'cyan',
      value: metrics.totalAmountLabel,
    },
    {
      icon: CheckCircle2,
      label: 'Settled Amount',
      tone: 'emerald',
      value: metrics.settledAmountLabel,
    },
    {
      icon: CreditCard,
      label: 'Linked Bookings',
      tone: 'amber',
      value: metrics.linkedBookingsLabel,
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

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.95fr)]">
        <DashboardSection
          title="Payment Method Mix"
          icon={<CreditCard size={16} className="text-primary-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              Top Method: {isLoading ? 'Loading...' : metrics.topPaymentMethodLabel}
            </span>
          }
          bodyClassName="border-t border-slate-200 p-4 sm:p-5"
        >
          {isLoading ? (
            renderEmptyState('Loading transaction payment mix...')
          ) : metrics.paymentMethodBreakdown.length ? (
            <div className="grid gap-4">
              {metrics.paymentMethodBreakdown.map((item) => (
                <article key={item.key} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${item.toneClassName}`}
                      >
                        {item.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{item.countLabel} transactions</span>
                    </div>
                    <span className="text-sm font-bold tabular-nums text-slate-700">{item.amountLabel}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-gradient-to-r from-primary-600 via-cyan-500 to-emerald-500"
                      style={{ width: item.width }}
                    />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            renderEmptyState('No transactions are available for this page.')
          )}
        </DashboardSection>

        <DashboardSection
          title="Settlement Snapshot"
          icon={<Wallet size={16} className="text-emerald-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              Page {pagination?.currentPage ?? 1} of {pagination?.lastPage ?? 1}
            </span>
          }
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            renderEmptyState('Preparing the latest settlement snapshot...')
          ) : (
            <div className="divide-y divide-slate-100">
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Pending Settlement</p>
                <p className="mt-2 text-sm font-semibold text-amber-700">{metrics.pendingSettlementAmountLabel}</p>
              </article>
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Distinct Purposes</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{metrics.distinctPurposesLabel}</p>
              </article>
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Latest Transaction</p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{metrics.latestTransactionLabel}</p>
              </article>
              <article className="px-5 py-4">
                <p className="text-[11px] font-bold uppercase text-primary-600">Settlement Statuses</p>
                <div className="mt-3 grid gap-2.5">
                  {metrics.settlementBreakdown.length ? (
                    metrics.settlementBreakdown.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5"
                      >
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${item.toneClassName}`}
                        >
                          {item.label}
                        </span>
                        <span className="text-sm font-bold text-slate-700">{item.countLabel}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm font-medium text-slate-500">No settlement data on this page.</p>
                  )}
                </div>
              </article>
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
