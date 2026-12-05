import { CalendarCheck, RefreshCcw } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { DrawerTable } from '../../../components/ui/DrawerTable'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'

const bookingColumns = [
  {
    key: 'booking',
    label: 'Booking ID',
    primary: true,
    render: (row) => <span className="font-medium text-slate-900">{row.bookingIdLabel}</span>,
  },
  { key: 'customer', label: 'Customer', render: (row) => row.userName },
  { key: 'trip', label: 'Trip', render: (row) => row.tripNameLabel },
  {
    key: 'type',
    label: 'Type',
    render: (row) => (
      <span className="inline-flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.typeColor }} />
        {row.bookingTypeLabel}
      </span>
    ),
  },
  { key: 'product', label: 'Product', render: (row) => row.productNameLabel },
  {
    key: 'status',
    label: 'Status',
    render: (row) => (
      <span
        className={`inline-flex justify-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] ${row.paymentStatusToneClassName}`}
      >
        {row.paymentStatusLabel}
      </span>
    ),
  },
  { key: 'seats', label: 'Seats', render: (row) => row.seatCountLabel },
  { key: 'date', label: 'Date', render: (row) => row.bookingDateLabel },
]

/** Every booking made in the current month, opened from the dashboard. */
export function CurrentMonthBookingsDrawer({ error, isLoading, monthLabel, onClose, onRefresh, rows, summary }) {
  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Current month bookings"
      title={monthLabel}
      subtitle="Customer, trip, type, payment status and booking date for this month."
      isLoading={isLoading}
      loadingText="Loading current month bookings..."
      error={error}
      width="5xl"
      headerAction={
        <Button variant="secondary" size="sm" icon={RefreshCcw} onClick={onRefresh} disabled={isLoading}>
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      }
      hero={{
        icon: CalendarCheck,
        overline: 'Bookings this month',
        value: summary.totalBookingsLabel,
        meta: `Latest booking: ${summary.latestBookingLabel}`,
        stats: [
          { label: 'Confirmed', value: summary.confirmedBookingsLabel, valueClassName: 'text-emerald-700' },
          { label: 'Customers', value: summary.totalCustomersLabel },
          { label: 'Seats', value: summary.totalSeatsLabel },
        ],
      }}
    >
      <DrawerSection
        title="Monthly booking ledger"
        icon={CalendarCheck}
        action={<span className="text-xs font-medium text-slate-500">{rows.length} rows</span>}
      >
        <DrawerTable
          columns={bookingColumns}
          rows={rows}
          minWidth={900}
          emptyMessage="No bookings found for this month."
        />
      </DrawerSection>
    </RecordDrawer>
  )
}
