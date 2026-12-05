import dayjs from 'dayjs'
import { Armchair, DollarSign, RefreshCcw, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import {
  Alert,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  StatusBadge,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { fetchTripUsers } from '../service/tripsService'
import { calculateBookingTotal } from '../utils/calculate'

const formatMoney = (value) =>
  Number(value || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const countSeats = (seatIds) =>
  String(seatIds ?? '')
    .split(',')
    .filter((seat) => seat.trim() !== '').length

const columns = [
  {
    id: 'name',
    header: 'Passenger',
    render: (user) => (
      <div className="min-w-0">
        <p className="font-semibold text-slate-900">{user.user_name ?? user.name ?? 'Guest User'}</p>
        <p className="truncate text-xs text-slate-500">{user.user_email ?? user.email ?? '—'}</p>
      </div>
    ),
  },
  {
    id: 'booking_date',
    header: 'Booking Date',
    render: (user) => {
      const parsed = dayjs(user.booking_date ?? user.created_at)
      return <span className="text-sm text-slate-700">{parsed.isValid() ? parsed.format('DD MMM YYYY') : '—'}</span>
    },
  },
  {
    id: 'status',
    header: 'Status',
    render: (user) => <StatusBadge status={user.booking_status ?? user.status ?? 'pending'} />,
  },
  {
    id: 'seat_ids',
    header: 'Seats',
    render: (user) => <span className="font-mono text-xs text-slate-700">{user.seat_ids ?? '—'}</span>,
  },
  {
    id: 'price',
    header: 'Unit Price',
    render: (user) => <span className="tabular-nums text-slate-700">BDT {formatMoney(user.price)}</span>,
  },
  {
    id: 'total',
    header: 'Total Payment',
    render: (user) => (
      <span className="font-semibold tabular-nums text-slate-900">
        BDT {formatMoney(calculateBookingTotal(user.seat_ids, user.price))}
      </span>
    ),
  },
]

export default function TripUsersPage() {
  const { id } = useParams()
  const toast = useToast()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!id) return undefined
    let active = true

    const fetchUsers = async () => {
      try {
        const result = await fetchTripUsers(id)
        if (!active) return
        setUsers(Array.isArray(result) ? result : [])
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load trip users.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchUsers()

    return () => {
      active = false
    }
  }, [id, refreshKey, toast])

  const loadUsers = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return users
    return users.filter((user) =>
      [user.name, user.user_name, user.email, user.user_email, user.seat_ids, user.status, user.booking_status].some(
        (field) => String(field ?? '').toLowerCase().includes(query),
      ),
    )
  }, [search, users])

  const summary = useMemo(() => {
    const grandTotal = filteredUsers.reduce((sum, user) => sum + calculateBookingTotal(user.seat_ids, user.price), 0)
    const totalSeats = filteredUsers.reduce((sum, user) => sum + countSeats(user.seat_ids), 0)

    return {
      grandTotalLabel: `BDT ${formatMoney(grandTotal)}`,
      totalBookings: filteredUsers.length,
      totalSeats,
    }
  }, [filteredUsers])

  return (
    <PageContainer>
      <PageHeader
        icon={UsersRound}
        eyebrow="Operations"
        title={`Trip Users (ID: ${id})`}
        description="Review passengers booked on this trip, seat allocations, payment status, and collected revenue."
        backTo={APP_ROUTES.trips}
        backLabel="Back to trips"
        meta={<PageHeaderMeta icon={DollarSign}>{summary.grandTotalLabel}</PageHeaderMeta>}
      />

      <MetricGrid columns={3}>
        <MetricCard
          title="Total Revenue"
          value={summary.grandTotalLabel}
          icon={DollarSign}
          tone="emerald"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Bookings"
          value={summary.totalBookings}
          icon={UsersRound}
          tone="blue"
          isLoading={isLoading}
        />
        <MetricCard
          title="Booked Seats"
          value={summary.totalSeats}
          icon={Armchair}
          tone="amber"
          isLoading={isLoading}
        />
      </MetricGrid>

      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={loadUsers}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={columns}
        data={filteredUsers}
        emptyMessage="No users found for this trip."
        isLoading={isLoading}
        onSearchChange={setSearch}
        pagination={{
          currentPage: 1,
          from: filteredUsers.length ? 1 : 0,
          lastPage: 1,
          to: filteredUsers.length,
          total: filteredUsers.length,
        }}
        resultLabel={`Showing ${filteredUsers.length} passengers • Grand Total: ${summary.grandTotalLabel}`}
        search={search}
        searchPlaceholder="Search by passenger name, email, seat, or status"
      />
    </PageContainer>
  )
}
