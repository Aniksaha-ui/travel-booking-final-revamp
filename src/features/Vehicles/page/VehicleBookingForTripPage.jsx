import { Armchair, Bus, CalendarCheck2, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Alert,
  Button,
  DashboardSection,
  FormSection,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { SeatLayout } from '../../Trips/component/SeatLayout.jsx'
import { getVehicleSeatLayout } from '../../VehicleWiseSeatReport/service/vehicleWiseSeatReportService'
import { bookVehicleForTrip, fetchTripDropdown } from '../service/vehiclesService'

export default function VehicleBookingForTripPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [tripId, setTripId] = useState('')
  const [trips, setTrips] = useState([])
  const [seats, setSeats] = useState([])
  const [seatSummary, setSeatSummary] = useState({ availableSeats: 0, bookedSeats: 0, totalSeats: 0 })
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    const loadData = async () => {
      setIsLoading(true)
      setError('')

      try {
        const [seatResult, tripOptions] = await Promise.all([getVehicleSeatLayout(id), fetchTripDropdown()])
        if (!mounted) return

        setSeats(seatResult.seats ?? [])
        setSeatSummary(seatResult.summary ?? { availableSeats: 0, bookedSeats: 0, totalSeats: 0 })
        setTrips(Array.isArray(tripOptions) ? tripOptions : [])
      } catch (loadError) {
        if (!mounted) return
        const message = loadError.message || 'Unable to load vehicle seat and trip information.'
        setError(message)
        toast.error(message)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    if (id) {
      void loadData()
    }

    return () => {
      mounted = false
    }
  }, [id, toast])

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!tripId) {
      toast.error('Please select a trip before booking this vehicle.')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await bookVehicleForTrip({ trip_id: tripId, vehicle_id: id })
      toast.success(result.message)
      navigate(APP_ROUTES.vehicles)
    } catch (submitError) {
      toast.error(submitError.message || 'Unable to book vehicle for trip.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <PageLoadingState message="Loading vehicle booking details..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Bus}
        eyebrow="Operations"
        title={`Book Vehicle #${id} for Trip`}
        description="Assign this vehicle to an active trip and review its current seat layout before confirming."
        backTo={APP_ROUTES.vehicles}
        backLabel="Back to vehicles"
        meta={<PageHeaderMeta icon={Armchair}>{seatSummary.totalSeats} total seats</PageHeaderMeta>}
      />

      <MetricGrid columns={3}>
        <MetricCard title="Total Seats" value={seatSummary.totalSeats} icon={Armchair} tone="blue" />
        <MetricCard title="Available Seats" value={seatSummary.availableSeats} icon={CalendarCheck2} tone="emerald" />
        <MetricCard title="Booked Seats" value={seatSummary.bookedSeats} icon={Bus} tone="amber" />
      </MetricGrid>

      <Alert>{error}</Alert>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormSection title="Trip Assignment" description="Choose the trip that will use this vehicle.">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="crud-field md:col-span-2">
              <span>Select Trip</span>
              <select name="trip_id" value={tripId} onChange={(event) => setTripId(event.target.value)} required>
                <option value="">Select a trip</option>
                {trips.map((trip) => (
                  <option key={trip.id} value={trip.id}>
                    {trip.trip_name || trip.name || `Trip #${trip.id}`}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.vehicles)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Booking...' : 'Book Vehicle for Trip'}
          </Button>
        </div>
      </form>

      <DashboardSection
        title="Bus Seat Layout"
        description="Current seat availability grouped by class"
        icon={<Armchair className="text-primary-600" />}
        bodyClassName="p-4 sm:p-5"
      >
        <SeatLayout seats={seats} />
      </DashboardSection>
    </PageContainer>
  )
}
