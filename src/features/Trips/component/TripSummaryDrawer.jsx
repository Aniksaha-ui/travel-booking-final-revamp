import { Armchair, Route } from 'lucide-react'
import { DrawerTable } from '../../../components/ui/DrawerTable'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'
import { SeatLayout } from './SeatLayout'

const formatNumber = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0)

const summaryColumns = [
  {
    key: 'route',
    label: 'Route',
    primary: true,
    render: (row) => <span className="font-medium text-slate-900">{row.route_name}</span>,
  },
  { key: 'total', label: 'Total seats', align: 'right', render: (row) => formatNumber(row.total_seats) },
  { key: 'available', label: 'Available', align: 'right', render: (row) => formatNumber(row.available_seats) },
  { key: 'booked', label: 'Booked', align: 'right', render: (row) => formatNumber(row.booked_seats) },
  {
    key: 'revenue',
    label: 'Revenue',
    align: 'right',
    render: (row) => <span className="font-semibold tabular-nums text-slate-900">BDT {formatNumber(row.revenue)}</span>,
  },
]

/** Seat occupancy and revenue for one trip, with its seat map. */
export function TripSummaryDrawer({ data, loading, onClose, trip }) {
  const rows = data.tripSummaries ?? []
  const totals = rows.reduce(
    (sum, row) => ({
      seats: sum.seats + (Number(row.total_seats) || 0),
      available: sum.available + (Number(row.available_seats) || 0),
      booked: sum.booked + (Number(row.booked_seats) || 0),
      revenue: sum.revenue + (Number(row.revenue) || 0),
    }),
    { seats: 0, available: 0, booked: 0, revenue: 0 },
  )
  const occupancy = totals.seats ? Math.round((totals.booked / totals.seats) * 100) : 0

  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Booking summary"
      title={trip?.trip_name ?? 'Trip summary'}
      recordId={trip?.id ? `TRP #${trip.id}` : undefined}
      isLoading={loading}
      loadingText="Loading trip summary..."
      hero={{
        icon: Route,
        overline: 'Trip revenue',
        value: `BDT ${formatNumber(totals.revenue)}`,
        valueClassName: 'tabular-nums text-primary-700',
        meta: `${occupancy}% of seats booked across ${rows.length} ${rows.length === 1 ? 'route' : 'routes'}`,
        stats: [
          { label: 'Total seats', value: formatNumber(totals.seats) },
          { label: 'Booked', value: formatNumber(totals.booked), valueClassName: 'text-amber-700' },
          { label: 'Available', value: formatNumber(totals.available), valueClassName: 'text-emerald-700' },
          { label: 'Occupancy', value: `${occupancy}%` },
        ],
      }}
    >
      <DrawerSection title="Route breakdown" icon={Route}>
        <DrawerTable
          columns={summaryColumns}
          rows={rows}
          getRowKey={(row, index) => `${row.route_name}-${index}`}
          emptyMessage="No trip summary is available."
        />
      </DrawerSection>
      <DrawerSection title="Seat map" icon={Armchair}>
        <SeatLayout seats={data.seat_layout ?? []} />
      </DrawerSection>
    </RecordDrawer>
  )
}
