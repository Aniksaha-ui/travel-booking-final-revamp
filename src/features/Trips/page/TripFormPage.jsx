import { Route, Save } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Button,
  FormSection,
  OutlinedField,
  PageContainer,
  PageHeader,
  PageLoadingState,
  outlinedControlClass,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { fetchRouteDropdown } from '../../Routes/service/routesService'
import { fetchVehicleDropdown } from '../../Vehicles/service/vehiclesService'
import { toTripFormData, tripFields } from '../constants/trips.constants.jsx'
import { fetchTripById, tripsApi } from '../service/tripsService'

const formatDateInputValue = (value) => {
  if (!value) return ''
  const dateParts = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (dateParts) return `${dateParts[1]}-${dateParts[2]}-${dateParts[3]}`
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const formatTimeInputValue = (value) => {
  if (!value) return '00:00'
  const timeValue = String(value).trim()
  const twelveHourMatch = timeValue.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i)

  if (twelveHourMatch) {
    const [, hourValue, minute, period] = twelveHourMatch
    let hour = Number(hourValue)
    if (period.toUpperCase() === 'AM' && hour === 12) hour = 0
    else if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12
    return `${String(hour).padStart(2, '0')}:${minute}`
  }

  const twentyFourHourMatch = timeValue.match(/^(\d{1,2}):(\d{2})/)
  if (twentyFourHourMatch) {
    return `${twentyFourHourMatch[1].padStart(2, '0')}:${twentyFourHourMatch[2]}`
  }

  return '00:00'
}

export default function TripFormPage({ action = 'add' }) {
  const isEditing = action === 'update'
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()

  const [options, setOptions] = useState({ routes: [], vehicles: [] })
  const [editingTrip, setEditingTrip] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm({
    defaultValues: {
      arrival_at: '00:00',
      arrival_time: '',
      departure_at: '00:00',
      departure_time: '',
      image: '',
      is_active: '1',
      price: '',
      route_id: '',
      trip_name: '',
      vehicle_id: '',
    },
    mode: 'onBlur',
  })

  useEffect(() => {
    let mounted = true

    const loadInitial = async () => {
      setIsLoading(true)

      try {
        const [vehicles, routes, tripData] = await Promise.all([
          fetchVehicleDropdown(),
          fetchRouteDropdown(),
          isEditing && id ? fetchTripById(id) : Promise.resolve(null),
        ])

        if (!mounted) return

        const vehicleList = Array.isArray(vehicles) ? vehicles : []
        const routeList = Array.isArray(routes) ? routes : []
        setOptions({ routes: routeList, vehicles: vehicleList })

        if (tripData) {
          setEditingTrip(tripData)
          reset({
            arrival_at: formatTimeInputValue(tripData.arrival_at),
            arrival_time: formatDateInputValue(tripData.arrival_time),
            departure_at: formatTimeInputValue(tripData.departure_at),
            departure_time: formatDateInputValue(tripData.departure_time),
            image: '',
            is_active: String(tripData.is_active ?? '1'),
            price: tripData.price ?? '',
            route_id: tripData.route_id ? String(tripData.route_id) : '',
            trip_name: tripData.trip_name ?? '',
            vehicle_id: tripData.vehicle_id ? String(tripData.vehicle_id) : '',
          })
        }
      } catch (error) {
        if (!mounted) return
        toast.error(error.message || 'Unable to load trip form data.')
        if (isEditing) navigate(APP_ROUTES.trips)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    void loadInitial()

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, reset, toast])

  const resolvedFields = useMemo(
    () =>
      tripFields.map((field) => {
        if (field.name === 'vehicle_id') {
          return {
            ...field,
            options: options.vehicles.map((vehicle) => ({
              value: String(vehicle.id),
              label: vehicle.vehicle_name,
            })),
          }
        }
        if (field.name === 'route_id') {
          return {
            ...field,
            options: options.routes.map((route) => ({
              value: String(route.id),
              label: route.route_name,
            })),
          }
        }
        return field
      }),
    [options.routes, options.vehicles],
  )

  const onSubmit = async (values) => {
    try {
      const formData = toTripFormData(values, isEditing ? { id: editingTrip?.id ?? id } : null)

      if (isEditing && id) {
        await tripsApi.update(id, formData)
        toast.success('Trip updated successfully.')
      } else {
        await tripsApi.create(formData)
        toast.success('Trip created successfully.')
      }

      navigate(APP_ROUTES.trips)
    } catch (error) {
      toast.error(error.message || `Unable to ${isEditing ? 'update' : 'create'} trip.`)
    }
  }

  if (isLoading) {
    return <PageLoadingState message={isEditing ? 'Loading trip details...' : 'Loading trip form...'} />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Route}
        eyebrow="Operations"
        title={isEditing ? 'Update Trip' : 'Create Trip'}
        description="Configure vehicle assignment, route, schedule dates, departure/arrival times, and ticket fare."
        backTo={APP_ROUTES.trips}
        backLabel="Back to trips"
      />

      <form className="flex flex-col gap-5" encType="multipart/form-data" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormSection title="Trip Schedule & Fare" description="Enter trip details and timetable information.">
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {resolvedFields.map((field) => (
              <OutlinedField key={field.name} label={field.label} error={errors[field.name]?.message}>
                {field.type === 'select' ? (
                  <select className={outlinedControlClass} {...register(field.name, field.rules)}>
                    <option value="">Select {field.label.toLowerCase()}</option>
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'file' ? (
                  <input
                    type="file"
                    accept={field.accept}
                    className={outlinedControlClass}
                    {...register(field.name, field.rules)}
                  />
                ) : (
                  <input
                    type={field.type ?? 'text'}
                    placeholder={field.placeholder}
                    className={outlinedControlClass}
                    {...register(field.name, field.rules)}
                  />
                )}
              </OutlinedField>
            ))}
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.trips)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Trip' : 'Create Trip'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
