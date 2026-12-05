import { BookOpenCheck, Printer, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { bookingSummaryColumns } from '../component/column.jsx'
import { BookingSummaryOverview } from '../component/BookingSummaryOverview.jsx'
import { BOOKING_SUMMARY_COPY } from '../constants/bookingSummary.constants'
import useBookingSummary from '../hooks/useBookingSummary'
import { filterBookingSummaryRows } from '../utils/bookingSummaryUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function BookingSummaryPage() {
  const { data, error, isLoading, refresh } = useBookingSummary()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterBookingSummaryRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={BookOpenCheck}
        eyebrow="Booking report"
        title={BOOKING_SUMMARY_COPY.title}
        description={BOOKING_SUMMARY_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={BookOpenCheck}>{summary.totalBookingsLabel} total bookings</PageHeaderMeta>}
      />

      <BookingSummaryOverview isLoading={isLoading} summary={summary} />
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
              Export Data
            </AdminTableButton>
          </>
        }
        columns={bookingSummaryColumns}
        data={filteredRows}
        emptyMessage="No booking summary data found."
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
        searchPlaceholder={BOOKING_SUMMARY_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
