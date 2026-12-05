import { Activity, ArrowDownCircle, ArrowUpCircle, CalendarRange, Wallet } from 'lucide-react'
import dayjs from 'dayjs'
import { useState } from 'react'
import { useToast } from '../../../components/common/Toaster'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { DailyBalanceMonthFilter } from '../component/DailyBalanceMonthFilter'
import { DailyBalanceHistoryTable } from '../component/DailyBalanceHistoryTable'
import { DailyBalanceLedger } from '../component/DailyBalanceLedger'
import { DailyBalanceOverview } from '../component/DailyBalanceOverview'
import { DailyBalanceReportViewer } from '../component/DailyBalanceReportViewer'
import useDailyBalanceHistory from '../hooks/useDailyBalanceHistory'
import useDailyBalanceReport from '../hooks/useDailyBalanceReport'
import { getCurrentDailyBalanceMonth } from '../service/dailyBalanceService'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

function DailyBalanceSummary({ summary }) {
  const items = [
    {
      label: 'Current Balance',
      value: summary.currentBalanceLabel,
      icon: Wallet,
      tone: 'blue',
    },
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
      label: 'Transactions',
      value: String(summary.txCount),
      icon: Activity,
      tone: 'cyan',
    },
  ]

  return (
    <MetricGrid aria-label="Daily balance summary">
      {items.map((item) => (
        <DashboardMetricCard key={item.label} icon={item.icon} label={item.label} tone={item.tone} value={item.value} />
      ))}
    </MetricGrid>
  )
}

export default function DailyBalancePage() {
  const toast = useToast()
  const [selectedMonth, setSelectedMonth] = useState(getCurrentDailyBalanceMonth())
  const [draftMonth, setDraftMonth] = useState(selectedMonth)
  const [selectedReport, setSelectedReport] = useState(null)
  const { data: reportData, error: reportError, isLoading: isReportLoading } = useDailyBalanceReport(selectedMonth)
  const {
    data: historyData,
    error: historyError,
    isLoading: isHistoryLoading,
    page: historyPage,
    setPage: setHistoryPage,
  } = useDailyBalanceHistory()
  const hasMonthChanges = draftMonth !== selectedMonth

  const handleApplyMonth = () => {
    if (!draftMonth || !dayjs(`${draftMonth}-01`).isValid()) {
      toast.error('Please select a valid month.')
      return
    }

    setSelectedMonth(draftMonth)
  }

  const handleResetMonth = () => {
    const currentMonth = getCurrentDailyBalanceMonth()
    setDraftMonth(currentMonth)
    setSelectedMonth(currentMonth)
  }

  return (
    <PageContainer>
      <PageHeader
        icon={CalendarRange}
        eyebrow="Finance report"
        title="Monthly Daily Balance"
        description="Daily financial movement for the selected month, with previous-month report history."
        back={<ReportHubBackLink />}
        meta={
          <PageHeaderMeta icon={CalendarRange}>
            {reportData.titleDateRange || reportData.monthLabel || 'Current month'}
          </PageHeaderMeta>
        }
      />

      <section className="routes-table-card mb-6">
        <div className="routes-table-toolbar !h-auto !justify-between gap-4 px-4 py-3">
          <DailyBalanceMonthFilter
            draftMonth={draftMonth}
            hasChanges={hasMonthChanges}
            isLoading={isReportLoading}
            onApply={handleApplyMonth}
            onMonthChange={setDraftMonth}
            onReset={handleResetMonth}
          />
        </div>
      </section>

      <DailyBalanceSummary summary={reportData.summary} />
      <DailyBalanceOverview isLoading={isReportLoading} rows={reportData.rows} summary={reportData.summary} />
      <Alert>{reportError}</Alert>

      <div className="space-y-6">
        <DailyBalanceLedger
          error={reportError}
          isLoading={isReportLoading}
          rows={reportData.rows}
          summary={reportData.summary}
        />

        <DailyBalanceHistoryTable
          error={historyError}
          isLoading={isHistoryLoading}
          onPreview={setSelectedReport}
          page={historyPage}
          pagination={historyData.pagination}
          reports={historyData.rows}
          setPage={setHistoryPage}
        />
      </div>

      {selectedReport ? (
        <DailyBalanceReportViewer onClose={() => setSelectedReport(null)} report={selectedReport} />
      ) : null}
    </PageContainer>
  )
}
