import { RefreshCcw, Repeat2 } from 'lucide-react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { BookingFrequencyOverview } from '../component/BookingFrequencyOverview.jsx'
import { bookingFrequencyColumns } from '../component/column.jsx'
import { BOOKING_FREQUENCY_PER_USER_COPY } from '../constants/bookingFrequencyPerUser.constants'
import useBookingFrequencyPerUser from '../hooks/useBookingFrequencyPerUser'
import { buildBookingFrequencySummary } from '../utils/bookingFrequencyPerUserUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function BookingFrequencyPerUserPage() {
  const { error, isLoading, items, page, pagination, refresh, search, setPage, setSearch } =
    useBookingFrequencyPerUser()
  const summary = buildBookingFrequencySummary(items)

  return (
    <PageContainer>
      <PageHeader
        icon={Repeat2}
        eyebrow="Booking report"
        title={BOOKING_FREQUENCY_PER_USER_COPY.title}
        description={BOOKING_FREQUENCY_PER_USER_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Repeat2}>{summary.topCustomerLabel}</PageHeaderMeta>}
      />

      <BookingFrequencyOverview isLoading={isLoading} summary={summary} />

      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={() => refresh()}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={bookingFrequencyColumns}
        data={items}
        emptyMessage="No booking frequency records found."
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
            ? `Showing ${pagination.from}-${pagination.to} of ${pagination.total} customers`
            : `Showing ${items.length} customers`
        }
        search={search}
        searchPlaceholder={BOOKING_FREQUENCY_PER_USER_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
