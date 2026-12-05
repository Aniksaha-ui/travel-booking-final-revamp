import { ArrowDownCircle, ArrowUpCircle, History, Wallet } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'

function SnapshotRow({ label, tone = 'text-slate-900', value }) {
  return (
    <article className="px-5 py-4">
      <p className="text-[11px] font-bold uppercase text-primary-600">{label}</p>
      <p className={`mt-2 text-sm font-semibold ${tone}`}>{value}</p>
    </article>
  )
}

function renderEmptyState(message) {
  return (
    <div className="flex min-h-[220px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

export function AccountHistoryOverview({ isLoading, summary }) {
  const metricItems = [
    {
      icon: Wallet,
      label: 'Credited Amount',
      tone: 'blue',
      value: summary.creditedAmountLabel,
    },
    {
      icon: History,
      label: 'Transactions in View',
      tone: 'cyan',
      value: summary.transactionCountLabel,
    },
    {
      icon: ArrowUpCircle,
      label: 'Credits on Page',
      tone: 'emerald',
      value: summary.creditCountLabel,
    },
    {
      icon: ArrowDownCircle,
      label: 'Debits on Page',
      tone: 'amber',
      value: summary.debitCountLabel,
    },
  ]

  return (
    <>
      <MetricGrid aria-label="Account history summary">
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

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,0.95fr)]">
        <DashboardSection
          title="Gateway Volume on Current Page"
          icon={<Wallet size={16} className="text-primary-600" />}
          action={
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500">
              Top Gateway: {isLoading ? 'Loading...' : summary.topGatewayLabel}
            </span>
          }
          bodyClassName="border-t border-slate-200 p-4 sm:p-5"
        >
          {isLoading ? (
            renderEmptyState('Loading gateway volume...')
          ) : summary.gatewayBreakdown.length ? (
            <div className="grid gap-4">
              {summary.gatewayBreakdown.map((item) => (
                <article key={item.label} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-700">{item.amountLabel}</span>
                  </div>
                  <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-2 rounded-full" style={{ backgroundColor: item.color, width: item.width }} />
                  </div>
                  <p className="text-xs font-medium text-slate-500">{item.countLabel} transactions</p>
                </article>
              ))}
            </div>
          ) : (
            renderEmptyState('No gateway breakdown is available for this date range.')
          )}
        </DashboardSection>

        <DashboardSection
          title="Transfer Snapshot"
          icon={<History size={16} className="text-emerald-600" />}
          bodyClassName="border-t border-slate-200"
        >
          {isLoading ? (
            renderEmptyState('Preparing the latest transfer snapshot...')
          ) : (
            <div className="divide-y divide-slate-100">
              <SnapshotRow label="Page Movement" value={summary.pageTotalAmountLabel} />
              <SnapshotRow label="Unique Accounts" value={summary.uniqueAccountsLabel} />
              <SnapshotRow label="Largest Transfer" tone="text-emerald-600" value={summary.largestTransferLabel} />
              <SnapshotRow label="Latest Transaction" value={summary.latestTransactionLabel} />
            </div>
          )}
        </DashboardSection>
      </section>
    </>
  )
}
