import { ArrowDownCircle, ArrowUpCircle, CalendarRange, Landmark, Wallet } from 'lucide-react'
import AdminDataTable from '../../../components/ui/AdminDataTable'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { MonthBalanceManagementOverview } from '../component/MonthBalanceManagementOverview'
import { monthRunningBalanceColumns } from '../component/column.jsx'
import { MONTH_RUNNING_BALANCE_COPY } from '../constants/monthRunningBalance.constants.jsx'
import useMonthRunningBalance from '../hooks/useMonthRunningBalance'
import { Alert, PageContainer, PageHeader } from '../../../components/ui'

function MonthRunningBalanceSummary({ summary }) {
  const items = [
    {
      label: 'Total Credit',
      value: summary.totalCreditLabel,
      icon: ArrowUpCircle,
      tone: 'emerald',
    },
    {
      label: 'Total Debit',
      value: summary.totalDebitLabel,
      icon: ArrowDownCircle,
      tone: 'amber',
    },
    {
      label: 'Latest Closing Balance',
      value: summary.latestClosingBalanceLabel,
      icon: Wallet,
      tone: 'blue',
    },
    {
      label: 'Average Closing Balance',
      value: summary.averageClosingBalanceLabel,
      icon: Landmark,
      tone: 'cyan',
    },
  ]

  return (
    <MetricGrid aria-label="Monthly balance summary">
      {items.map((item) => (
        <DashboardMetricCard key={item.label} icon={item.icon} label={item.label} tone={item.tone} value={item.value} />
      ))}
    </MetricGrid>
  )
}

export default function MonthRunningBalancePage() {
  const { data, error, isLoading, page, search, setPage, setSearch } = useMonthRunningBalance()
  const { pagination, rows, summary } = data

  return (
    <PageContainer>
      <PageHeader
        icon={CalendarRange}
        eyebrow="Finance report"
        title={MONTH_RUNNING_BALANCE_COPY.title}
        description={MONTH_RUNNING_BALANCE_COPY.subtitle}
        back={<ReportHubBackLink />}
      />

      <MonthRunningBalanceSummary summary={summary} />
      <MonthBalanceManagementOverview isLoading={isLoading} rows={rows} summary={summary} />

      <Alert>{error}</Alert>

      <AdminDataTable
        columns={monthRunningBalanceColumns}
        data={rows}
        emptyMessage="No monthly running balance records found."
        isLoading={isLoading}
        onPageChange={setPage}
        onSearchChange={(value) => {
          if (page !== 1) {
            setPage(1)
          }

          setSearch(value)
        }}
        pagination={pagination}
        resultLabel={
          pagination
            ? `Showing ${pagination.from}-${pagination.to} of ${pagination.total} months`
            : `Showing ${rows.length} months`
        }
        search={search}
        searchPlaceholder={MONTH_RUNNING_BALANCE_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
