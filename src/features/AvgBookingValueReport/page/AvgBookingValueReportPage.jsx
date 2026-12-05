import { BarChart3, Printer, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { avgBookingValueColumns } from '../component/column.jsx'
import { AvgBookingValueOverview } from '../component/AvgBookingValueOverview.jsx'
import { AVG_BOOKING_VALUE_REPORT_COPY } from '../constants/avgBookingValueReport.constants'
import useAvgBookingValueReport from '../hooks/useAvgBookingValueReport'
import { filterAvgBookingValueRows } from '../utils/avgBookingValueReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function AvgBookingValueReportPage() {
  const { data, error, isLoading, refresh } = useAvgBookingValueReport()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterAvgBookingValueRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={BarChart3}
        eyebrow="Booking report"
        title={AVG_BOOKING_VALUE_REPORT_COPY.title}
        description={AVG_BOOKING_VALUE_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={BarChart3}>{summary.averageValueLabel} average value</PageHeaderMeta>}
      />

      <AvgBookingValueOverview isLoading={isLoading} summary={summary} />
      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <>
            <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={refresh}>
              <RefreshCcw size={14} />
              Refresh
            </AdminTableButton>
            <AdminTableButton onClick={() => window.print()}>
              <Printer size={14} />
              Print Report
            </AdminTableButton>
          </>
        }
        columns={avgBookingValueColumns}
        data={filteredRows}
        emptyMessage="No average booking value data found."
        isLoading={isLoading}
        pagination={{
          currentPage: 1,
          from: filteredRows.length ? 1 : 0,
          lastPage: 1,
          to: filteredRows.length,
          total: filteredRows.length,
        }}
        resultLabel={
          search
            ? `Showing ${filteredRows.length} filtered booking types from ${rows.length} total types`
            : `Showing ${filteredRows.length} booking types`
        }
        search={search}
        searchPlaceholder={AVG_BOOKING_VALUE_REPORT_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
