import dayjs from 'dayjs'
import { CalendarCheck2, Check, Clock, Hotel, LogOut, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import {
  Alert,
  Badge,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
} from '../../../components/ui'
import useHotelCheckIn from '../hooks/useHotelCheckIn'

const STATUS_META = {
  pending: { label: 'Pending', tone: 'amber' },
  checked_in: { label: 'Checked In', tone: 'emerald' },
  checked_out: { label: 'Checked Out', tone: 'slate' },
}

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'checked_in', label: 'Checked In' },
  { key: 'checked_out', label: 'Checked Out' },
]

const formatStayDate = (value) => {
  if (!value) return '—'
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('DD MMM YYYY') : String(value)
}

export default function HotelCheckInPage() {
  const apiState = useHotelCheckIn()
  const [statusFilter, setStatusFilter] = useState('all')

  const visibleItems = useMemo(() => {
    if (statusFilter === 'all') return apiState.items
    return apiState.items.filter((item) => String(item.status ?? '').toLowerCase() === statusFilter)
  }, [apiState.items, statusFilter])

  const metrics = useMemo(() => {
    const counts = { pending: 0, checked_in: 0, checked_out: 0 }
    apiState.items.forEach((item) => {
      const key = String(item.status ?? '').toLowerCase()
      if (key in counts) counts[key] += 1
    })

    return {
      ...counts,
      total: apiState.pagination.total || apiState.items.length,
    }
  }, [apiState.items, apiState.pagination.total])

  const columns = useMemo(
    () => [
      {
        id: 'sl',
        header: '#SL',
        width: '68px',
        render: (_, index) => (
          <span className="font-mono text-xs text-slate-500">
            {(apiState.pagination.from || 1) + index}
          </span>
        ),
      },
      {
        id: 'name',
        header: 'Hotel Name',
        render: (row) => <span className="font-semibold text-slate-900">{row.name || '—'}</span>,
      },
      {
        id: 'hotel_booking_id',
        header: 'Booking ID',
        render: (row) => (
          <span className="font-mono text-xs font-semibold text-primary-700">#{row.hotel_booking_id}</span>
        ),
      },
      {
        id: 'check_in_time',
        header: 'Check-In Date',
        render: (row) => <span className="text-sm text-slate-700">{formatStayDate(row.check_in_time)}</span>,
      },
      {
        id: 'check_out_time',
        header: 'Check-Out Date',
        render: (row) => <span className="text-sm text-slate-700">{formatStayDate(row.check_out_time)}</span>,
      },
      {
        id: 'status',
        header: 'Status',
        render: (row) => {
          const key = String(row.status ?? '').toLowerCase()
          const meta = STATUS_META[key] ?? { label: row.status || 'Unknown', tone: 'slate' }
          return <Badge tone={meta.tone}>{meta.label}</Badge>
        },
      },
    ],
    [apiState.pagination.from],
  )

  return (
    <PageContainer>
      <PageHeader
        icon={CalendarCheck2}
        eyebrow="Catalog"
        title="Hotel Check-In"
        description="Manage guest hotel check-ins and check-outs across active reservations."
        meta={<PageHeaderMeta icon={Hotel}>{metrics.total} reservations</PageHeaderMeta>}
      />

      <MetricGrid columns={4}>
        <MetricCard
          title="Total Bookings"
          value={metrics.total}
          icon={Hotel}
          tone="blue"
          isLoading={apiState.isLoading}
        />
        <MetricCard
          title="Pending Check-In"
          value={metrics.pending}
          icon={Clock}
          tone="amber"
          isLoading={apiState.isLoading}
        />
        <MetricCard
          title="Checked In"
          value={metrics.checked_in}
          icon={CalendarCheck2}
          tone="emerald"
          isLoading={apiState.isLoading}
        />
        <MetricCard
          title="Checked Out"
          value={metrics.checked_out}
          icon={LogOut}
          tone="slate"
          isLoading={apiState.isLoading}
        />
      </MetricGrid>

      <Alert>{apiState.error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton
            className={apiState.isLoading ? 'opacity-60' : ''}
            disabled={apiState.isLoading}
            onClick={() => apiState.refresh()}
          >
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={columns}
        data={visibleItems}
        emptyMessage="No hotel check-in records found."
        filters={
          <div className="refund-filter-group">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`refund-filter-button ${statusFilter === filter.key ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        }
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(row) => {
          const status = String(row.status ?? '').toLowerCase()
          const isUpdating = String(apiState.updatingBookingId) === String(row.hotel_booking_id)

          if (status === 'pending') {
            return (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                disabled={isUpdating}
                onClick={() => apiState.changeCheckInStatus(row.hotel_booking_id, 'checked_in')}
              >
                <Check size={14} />
                {isUpdating ? 'Updating...' : 'Check In'}
              </button>
            )
          }

          if (status === 'checked_in') {
            return (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-900 disabled:opacity-60"
                disabled={isUpdating}
                onClick={() => apiState.changeCheckInStatus(row.hotel_booking_id, 'checked_out')}
              >
                <LogOut size={14} />
                {isUpdating ? 'Updating...' : 'Check Out'}
              </button>
            )
          }

          return <span className="text-xs font-medium text-slate-400">Completed</span>
        }}
        resultLabel={
          apiState.pagination.total
            ? `Showing ${visibleItems.length} of ${apiState.pagination.total} check-in records`
            : `Showing ${visibleItems.length} records`
        }
        rowActionsWidth="130px"
        search={apiState.search}
        searchPlaceholder="Search by hotel name or booking ID"
      />
    </PageContainer>
  )
}
