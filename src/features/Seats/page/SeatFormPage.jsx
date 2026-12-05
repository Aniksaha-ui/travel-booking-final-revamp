import { Armchair, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Button, FormSection, OutlinedField, PageContainer, PageHeader, outlinedControlClass } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { fetchVehicleDropdown } from '../../Vehicles/service/vehiclesService'
import { seatFields } from '../constants/seats.constants.jsx'
import { seatsApi } from '../service/seatsService'

export default function SeatFormPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [vehicles, setVehicles] = useState([])
  const [vehiclesLoading, setVehiclesLoading] = useState(true)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm({
    defaultValues: {
      is_available: '1',
      seat_class: '',
      seat_number: '',
      seat_type: '',
      vehicle_id: '',
    },
    mode: 'onBlur',
  })

  useEffect(() => {
    let mounted = true

    const loadVehicles = async () => {
      try {
        const list = await fetchVehicleDropdown()
        if (mounted) setVehicles(Array.isArray(list) ? list : [])
      } catch (error) {
        if (mounted) toast.error(error.message || 'Unable to load vehicles.')
      } finally {
        if (mounted) setVehiclesLoading(false)
      }
    }

    void loadVehicles()

    return () => {
      mounted = false
    }
  }, [toast])

  const onSubmit = async (values) => {
    try {
      await seatsApi.create(values)
      toast.success('Seat added successfully.')
      navigate(APP_ROUTES.seats)
    } catch (error) {
      toast.error(error.message || 'Unable to create seat.')
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Armchair}
        eyebrow="Operations"
        title="Add New Seat"
        description="Assign a seat number, cabin class, position type, and availability to a vehicle."
        backTo={APP_ROUTES.seats}
        backLabel="Back to seats"
      />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormSection title="Seat Configuration" description="Select a vehicle and configure seat attributes.">
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {seatFields.map((field) => {
              if (field.name === 'vehicle_id') {
                return (
                  <OutlinedField key={field.name} label="Vehicle" error={errors[field.name]?.message}>
                    <select
                      className={outlinedControlClass}
                      disabled={vehiclesLoading}
                      {...register(field.name, field.rules)}
                    >
                      <option value="">Select a vehicle</option>
                      {vehicles.map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.vehicle_name || `Vehicle #${vehicle.id}`}
                        </option>
                      ))}
                    </select>
                  </OutlinedField>
                )
              }

              return (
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
                  ) : (
                    <input
                      type={field.type ?? 'text'}
                      placeholder={field.placeholder}
                      className={outlinedControlClass}
                      {...register(field.name, field.rules)}
                    />
                  )}
                </OutlinedField>
              )
            })}
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.seats)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Create Seat'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
