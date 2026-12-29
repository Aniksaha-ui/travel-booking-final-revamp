import dayjs from 'dayjs'
import { CalendarClock, RefreshCcw } from 'lucide-react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { Badge, Button, PageContainer, PageHeader, StatusBadge } from '../../../components/ui'
import { useToast } from '../../../components/common/Toaster'
import useResourceCrud from '../../../hooks/useResourceCrud'
import { carBookingsApi } from '../service/carsService'

const RENTAL_STATUS = {
  reserved: { label: 'Reserved', tone: 'info', next: 'picked_up', action: 'Hand over' },
  picked_up: { label: 'Picked up', tone: 'warning', next: 'returned', action: 'Mark returned' },
  returned: { label: 'Returned', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
}

const formatDate = (value) => dayjs(value).format('DD MMM YYYY')

const columns = [
  {
    id: 'booking_id',
    label: 'Booking',
    width: '100px',
    render: (row) => <span className="font-mono text-xs font-semibold text-primary-700">#{row.booking_id}</span>,
  },
  {
    id: 'car_name',
    label: 'Car',
    width: '210px',
    render: (row) => (
      <div>
        <div className="font-semibold text-slate-900">{row.car_name}</div>
        <div className="font-mono text-xs text-slate-500">{row.registration_no}</div>
      </div>
    ),
  },
  {
    id: 'customer_name',
    label: 'Customer',
    width: '200px',
    render: (row) => (
      <div>
        <div className="text-slate-900">{row.customer_name || row.customer_email || 'Deleted user'}</div>
        <a className="text-xs text-primary-700" href={`tel:${row.phone}`}>
          {row.phone}
        </a>
      </div>
    ),
  },
  { id: 'pickup_address', label: 'Pickup Address', width: '220px' },
  {
    id: 'pickup_date',
    label: 'Rental Dates',
    width: '200px',
    render: (row) => `${formatDate(row.pickup_date)} – ${formatDate(row.return_date)}`,
  },
  {
    id: 'total_cost',
    label: 'Total',
    width: '120px',
    render: (row) => `BDT ${Number(row.total_cost).toLocaleString('en-US')}`,
  },
  {
    id: 'payment_status',
    label: 'Payment',
    width: '110px',
    render: (row) => <StatusBadge status={row.payment_status} />,
  },
  {
    id: 'rental_status',
    label: 'Rental',
    width: '120px',
    render: (row) => {
      const isOverdue = row.status === 'picked_up' && dayjs().isAfter(row.return_date, 'day')
      const status = isOverdue ? { label: 'Overdue', tone: 'danger' } : RENTAL_STATUS[row.status]
      return <Badge tone={status?.tone}>{status?.label ?? row.status}</Badge>
    },
  },
]

export default function CarBookingsPage() {
  const toast = useToast()
  const { isLoading, isMutating, items, pagination, refresh, search, setPage, setSearch, updateItem } = useResourceCrud(
    {
      api: carBookingsApi,
      resourceName: 'Rental',
    },
  )

  const changeStatus = async (row, status) => {
    try {
      await updateItem(row.id, { id: row.id, status })
    } catch (error) {
      toast.error(error.message || 'Unable to update the rental.')
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={CalendarClock}
        eyebrow="Car rental"
        title="Car Bookings"
        description="See who booked which car, hand it over on the pickup day, and mark it returned to make it free again."
      />

      <AdminDataTable
        actions={
          <AdminTableButton disabled={isLoading} onClick={() => refresh()}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={columns}
        data={items}
        emptyMessage="No car bookings found."
        isLoading={isLoading}
        onPageChange={setPage}
        onSearchChange={(value) => {
          setPage(1)
          setSearch(value)
        }}
        pagination={pagination}
        renderRowActions={(row) => {
          const { action, next } = RENTAL_STATUS[row.status] ?? {}

          return next && row.payment_status === 'paid' ? (
            <Button size="sm" variant="secondary" disabled={isMutating} onClick={() => changeStatus(row, next)}>
              {action}
            </Button>
          ) : null
        }}
        resultLabel={`Showing ${pagination.from ?? 0} to ${pagination.to ?? 0} of ${pagination.total ?? 0} entries`}
        rowActionsWidth="140px"
        search={search}
        searchPlaceholder="Search by booking, car, customer, or phone"
      />
    </PageContainer>
  )
}
