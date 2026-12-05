import { Armchair, CheckCircle2, DollarSign, RefreshCcw, Route, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Alert,
  Button,
  DashboardSection,
  DrawerTable,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { SeatLayout } from '../component/SeatLayout.jsx'
import { fetchTripSummary } from '../service/tripsService'

const formatNumber = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0)

const summaryColumns = [
  {
    key: 'route',
    label: 'Route Name',
    primary: true,
    render: (row) => <span className="font-semibold text-slate-900">{row.route_name}</span>,
  },
  { key: 'total', label: 'Total Seats', align: 'right', render: (row) => formatNumber(row.total_seats) },
  { key: 'available', label: 'Available Seats', align: 'right', render: (row) => formatNumber(row.available_seats) },
  { key: 'booked', label: 'Booked Seats', align: 'right', render: (row) => formatNumber(row.booked_seats) },
  {
    key: 'revenue',
    label: 'Revenue',
    align: 'right',
    render: (row) => <span className="font-semibold tabular-nums text-slate-900">BDT {formatNumber(row.revenue)}</span>,
  },
]

export default function TripDetailsPage() {
  const { tourId } = useParams()
  const toast = useToast()
  const [data, setData] = useState({ seat_layout: [], tripSummaries: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!tourId) return undefined
    let active = true

    const fetchSummary = async () => {
      try {
        const response = await fetchTripSummary(tourId)
        if (!active) return
        setData({
          seat_layout: response?.seat_layout ?? [],
          tripSummaries: response?.tripSummaries ?? [],
        })
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load trip summary.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchSummary()

    return () => {
      active = false
    }
  }, [refreshKey, toast, tourId])

  const loadSummary = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const totals = useMemo(() => {
    const rows = data.tripSummaries ?? []
    const sum = rows.reduce(
      (acc, row) => ({
        available: acc.available + (Number(row.available_seats) || 0),
        booked: acc.booked + (Number(row.booked_seats) || 0),
        revenue: acc.revenue + (Number(row.revenue) || 0),
        seats: acc.seats + (Number(row.total_seats) || 0),
      }),
      { available: 0, booked: 0, revenue: 0, seats: 0 },
    )
    const occupancy = sum.seats ? Math.round((sum.booked / sum.seats) * 100) : 0
    return { ...sum, occupancy }
  }, [data.tripSummaries])

  if (isLoading) {
    return <PageLoadingState message="Loading trip summary..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Route}
        eyebrow="Operations"
        title={`Trip Summary #${tourId}`}
        description="Inspect route-level seat inventory, revenue performance, and live bus seat layout."
        backTo={APP_ROUTES.trips}
        backLabel="Back to trips"
        meta={<PageHeaderMeta icon={Armchair}>{totals.occupancy}% occupancy</PageHeaderMeta>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/admin/trips/users/${tourId}`}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
            >
              <Users className="h-4 w-4" />
              Booked Users
            </Link>
            <Button variant="secondary" icon={RefreshCcw} onClick={loadSummary}>
              Refresh
            </Button>
          </div>
        }
      />

      <MetricGrid columns={4}>
        <MetricCard title="Trip Revenue" value={`BDT ${formatNumber(totals.revenue)}`} icon={DollarSign} tone="blue" />
        <MetricCard title="Total Seats" value={formatNumber(totals.seats)} icon={Armchair} tone="slate" />
        <MetricCard title="Booked Seats" value={formatNumber(totals.booked)} icon={Users} tone="amber" />
        <MetricCard title="Available Seats" value={formatNumber(totals.available)} icon={CheckCircle2} tone="emerald" />
      </MetricGrid>

      <Alert>{error}</Alert>

      <DashboardSection
        title="Route Breakdown"
        description="Seat capacity and revenue summary by route"
        icon={<Route className="text-primary-600" />}
        bodyClassName="p-4 sm:p-5"
      >
        <DrawerTable
          columns={summaryColumns}
          rows={data.tripSummaries}
          getRowKey={(row, index) => `${row.route_name}-${index}`}
          emptyMessage="No trip summary is available."
        />
      </DashboardSection>

      <DashboardSection
        title="Bus Seat Layout"
        description="Live seat availability grouped by cabin class"
        icon={<Armchair className="text-primary-600" />}
        bodyClassName="p-4 sm:p-5"
      >
        <SeatLayout seats={data.seat_layout} />
      </DashboardSection>
    </PageContainer>
  )
}
