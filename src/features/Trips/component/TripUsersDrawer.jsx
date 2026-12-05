import { UsersRound } from 'lucide-react'
import { StatusBadge } from '../../../components/ui/Badge'
import { DrawerTable } from '../../../components/ui/DrawerTable'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'
import { calculateBookingTotal } from '../utils/calculate'

const formatNumber = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0)

const countBookedSeats = (users = []) =>
  users.reduce(
    (totalSeats, user) =>
      totalSeats +
      String(user?.seat_ids ?? '')
        .split(',')
        .filter((seatId) => seatId.trim() !== '').length,
    0,
  )

const userColumns = [
  {
    key: 'user',
    label: 'Passenger',
    primary: true,
    render: (user) => (
      <div className="min-w-0">
        <p className="font-medium text-slate-900">{user.user_name ?? user.name ?? 'Guest User'}</p>
        <p className="truncate text-xs text-slate-500">{user.user_email ?? user.email ?? '—'}</p>
      </div>
    ),
  },
  { key: 'seats', label: 'Seats', render: (user) => <span className="font-mono text-xs">{user.seat_ids ?? '—'}</span> },
  { key: 'price', label: 'Price', align: 'right', render: (user) => `BDT ${formatNumber(user.price)}` },
  {
    key: 'total',
    label: 'Total',
    align: 'right',
    render: (user) => (
      <span className="font-semibold tabular-nums text-slate-900">
        BDT {formatNumber(calculateBookingTotal(user.seat_ids, user.price))}
      </span>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    render: (user) => <StatusBadge status={user.booking_status ?? user.status ?? '—'} />,
  },
]

/** Passengers booked on a trip and the value of their bookings. */
export function TripUsersDrawer({ loading, onClose, trip, users }) {
  const totalRevenue = users.reduce((sum, user) => sum + calculateBookingTotal(user.seat_ids, user.price), 0)

  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Booked passengers"
      title={trip?.trip_name ?? 'Trip users'}
      recordId={trip?.id ? `TRP #${trip.id}` : undefined}
      isLoading={loading}
      loadingText="Loading trip users..."
      hero={{
        icon: UsersRound,
        tone: 'emerald',
        overline: 'Total booking value',
        value: `BDT ${formatNumber(totalRevenue)}`,
        valueClassName: 'tabular-nums text-emerald-700',
        meta: 'Passenger-level bookings, seat assignments, and collected value for this trip.',
        stats: [
          { label: 'Passengers', value: users.length },
          { label: 'Booked seats', value: countBookedSeats(users) },
        ],
      }}
    >
      <DrawerSection title="Passengers" icon={UsersRound}>
        <DrawerTable
          columns={userColumns}
          rows={users}
          getRowKey={(user, index) => user.booking_id ?? user.id ?? index}
          emptyMessage="No users found for this trip."
        />
      </DrawerSection>
    </RecordDrawer>
  )
}
