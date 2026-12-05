import { Armchair, BusFront, CheckCircle2, Layers3, RefreshCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Alert,
  Button,
  DashboardSection,
  FilterChips,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
  SearchField,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { SeatLayout } from '../../Trips/component/SeatLayout.jsx'
import { VEHICLE_SEAT_STATUS_FILTERS } from '../constants/vehicleWiseSeatReport.constants'
import { getVehicleSeatLayout } from '../service/vehicleWiseSeatReportService'
import { buildVehicleSeatLayoutSummary } from '../utils/vehicleWiseSeatReportUtils'

function DistributionCard({ emptyText, items, title }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <p className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </p>
      {items.length ? (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.label} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="capitalize text-slate-600">{item.label}</span>
              <strong className="font-semibold tabular-nums text-slate-900">{item.count}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-4 text-sm text-slate-500">{emptyText}</p>
      )}
    </div>
  )
}

export default function VehicleSeatLayoutPage() {
  const { id } = useParams()
  const toast = useToast()

  const [seats, setSeats] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const search = useDebouncedValue(searchInput)

  useEffect(() => {
    if (!id) return undefined
    let active = true

    const fetchLayout = async () => {
      try {
        const response = await getVehicleSeatLayout(id)
        if (!active) return
        setSeats(response.seats ?? [])
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load vehicle seat layout.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchLayout()

    return () => {
      active = false
    }
  }, [id, refreshKey, toast])

  const loadLayout = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const summary = useMemo(() => buildVehicleSeatLayoutSummary(seats), [seats])

  const visibleSeats = useMemo(
    () =>
      seats.filter((seat) => {
        if (!String(seat.seat_number ?? '').toLowerCase().includes(search.trim().toLowerCase())) {
          return false
        }
        if (statusFilter === 'available') return seat.isAvailable
        if (statusFilter === 'booked') return !seat.isAvailable
        return true
      }),
    [search, seats, statusFilter],
  )

  if (isLoading) {
    return <PageLoadingState message="Loading vehicle seat layout..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={BusFront}
        eyebrow="Fleet report"
        title={`Vehicle #${id} Seat Layout`}
        description="Inspect live seat availability, class composition, and booking status for this vehicle."
        backTo={APP_ROUTES.vehicleWiseSeatReport}
        backLabel="Back to seat report"
        meta={<PageHeaderMeta icon={Armchair}>{summary.totalSeatsLabel} seats</PageHeaderMeta>}
        actions={
          <Button variant="secondary" icon={RefreshCcw} onClick={loadLayout}>
            Refresh
          </Button>
        }
      />

      <MetricGrid columns={4}>
        <MetricCard title="Total Seats" value={summary.totalSeatsLabel} icon={Armchair} tone="blue" />
        <MetricCard title="Available" value={summary.availableSeatsLabel} icon={CheckCircle2} tone="emerald" />
        <MetricCard title="Booked" value={summary.bookedSeatsLabel} icon={BusFront} tone="amber" />
        <MetricCard title="Availability Rate" value={summary.availabilityRatioLabel} icon={Layers3} tone="violet" />
      </MetricGrid>

      <Alert>{error}</Alert>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <DashboardSection
          title="Seat Map"
          description={`Showing ${visibleSeats.length} of ${summary.totalSeats} seats`}
          icon={<Armchair className="text-primary-600" />}
          bodyClassName="p-4 sm:p-5"
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchField
              label="Seat"
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Filter by seat number"
              className="sm:w-60"
            />
            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={VEHICLE_SEAT_STATUS_FILTERS.map((filter) => ({ value: filter.key, label: filter.label }))}
            />
          </div>
          <SeatLayout seats={visibleSeats} />
        </DashboardSection>

        <div className="space-y-4">
          <DistributionCard
            title="Seat Classes"
            items={summary.classDistribution}
            emptyText="No seat class data found."
          />
          <DistributionCard
            title="Seat Types"
            items={summary.typeDistribution}
            emptyText="No seat type data found."
          />
        </div>
      </div>
    </PageContainer>
  )
}
