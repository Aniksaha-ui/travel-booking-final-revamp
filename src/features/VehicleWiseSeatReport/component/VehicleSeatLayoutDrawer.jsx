import { useMemo, useState } from 'react'
import { Armchair, BusFront, Layers3 } from 'lucide-react'
import { FilterChips } from '../../../components/ui/FilterChips'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'
import { SearchField } from '../../../components/ui/SearchField'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { SeatLayout } from '../../Trips/component/SeatLayout'
import { VEHICLE_SEAT_STATUS_FILTERS } from '../constants/vehicleWiseSeatReport.constants'
import { buildVehicleSeatLayoutSummary } from '../utils/vehicleWiseSeatReportUtils'

function Distribution({ title, items, emptyText }) {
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

/** Seat availability map for one vehicle with search and status filters. */
export function VehicleSeatLayoutDrawer({ isLoading, onClose, seats, vehicle }) {
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const search = useDebouncedValue(searchInput)
  const fullSummary = useMemo(() => buildVehicleSeatLayoutSummary(seats), [seats])
  const visibleSeats = useMemo(
    () =>
      seats.filter((seat) => {
        if (!seat.seat_number.toLowerCase().includes(search.trim().toLowerCase())) return false
        if (statusFilter === 'available') return seat.isAvailable
        if (statusFilter === 'booked') return !seat.isAvailable
        return true
      }),
    [search, seats, statusFilter],
  )

  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Seat layout"
      title={vehicle?.vehicleName ?? 'Vehicle seat layout'}
      subtitle={vehicle?.vehicleType ?? 'Unspecified vehicle type'}
      recordId={vehicle?.vehicleId ? `VEH #${vehicle.vehicleId}` : undefined}
      isLoading={isLoading}
      loadingText="Loading vehicle seat layout..."
      width="5xl"
      hero={{
        icon: BusFront,
        overline: 'Seat availability',
        value: fullSummary.availabilityRatioLabel,
        meta: `${fullSummary.availableSeatsLabel} free out of ${fullSummary.totalSeatsLabel}`,
        stats: [
          { label: 'Total seats', value: fullSummary.totalSeatsLabel },
          { label: 'Available', value: fullSummary.availableSeatsLabel, valueClassName: 'text-emerald-700' },
          { label: 'Booked', value: fullSummary.bookedSeatsLabel, valueClassName: 'text-amber-700' },
        ],
      }}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <DrawerSection
          title="Seat map"
          icon={Armchair}
          action={
            <span className="text-xs font-medium text-slate-500">
              Showing {visibleSeats.length} of {fullSummary.totalSeats}
            </span>
          }
        >
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchField
              label="Seat"
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Filter by seat number"
              className="sm:w-56"
            />
            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={VEHICLE_SEAT_STATUS_FILTERS.map((filter) => ({ value: filter.key, label: filter.label }))}
            />
          </div>
          <SeatLayout seats={visibleSeats} />
        </DrawerSection>

        <DrawerSection title="Composition" icon={Layers3}>
          <div className="space-y-4">
            <Distribution
              title="Seat classes"
              items={fullSummary.classDistribution}
              emptyText="No seat class data found."
            />
            <Distribution
              title="Seat types"
              items={fullSummary.typeDistribution}
              emptyText="No seat type data found."
            />
          </div>
        </DrawerSection>
      </div>
    </RecordDrawer>
  )
}
