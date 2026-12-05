import { Bus, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Button, FormSection, OutlinedField, PageContainer, PageHeader, outlinedControlClass } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { fetchRouteDropdown } from '../../Routes/service/routesService'
import { vehicleFields } from '../constants/vehicles.constants.jsx'
import { vehiclesApi } from '../service/vehiclesService'

export default function VehicleFormPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [routes, setRoutes] = useState([])
  const [routesLoading, setRoutesLoading] = useState(true)

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm({
    defaultValues: {
      route_id: '',
      total_seats: '',
      vehicle_name: '',
      vehicle_type: '',
    },
    mode: 'onBlur',
  })

  useEffect(() => {
    let mounted = true

    const loadRoutes = async () => {
      try {
        const list = await fetchRouteDropdown()
        if (mounted) setRoutes(Array.isArray(list) ? list : [])
      } catch (error) {
        if (mounted) toast.error(error.message || 'Unable to load route options.')
      } finally {
        if (mounted) setRoutesLoading(false)
      }
    }

    void loadRoutes()

    return () => {
      mounted = false
    }
  }, [toast])

  const onSubmit = async (values) => {
    try {
      await vehiclesApi.create(values)
      toast.success('Vehicle created successfully.')
      navigate(APP_ROUTES.vehicles)
    } catch (error) {
      toast.error(error.message || 'Unable to create vehicle.')
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Bus}
        eyebrow="Operations"
        title="Add New Vehicle"
        description="Register a new fleet vehicle, seating capacity, and assigned route."
        backTo={APP_ROUTES.vehicles}
        backLabel="Back to vehicles"
      />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormSection title="Vehicle Details" description="Enter vehicle specifications and assign a primary route.">
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {vehicleFields.map((field) => {
              const options =
                field.name === 'route_id'
                  ? routes.map((route) => ({ value: String(route.id), label: route.route_name }))
                  : field.options

              return (
                <OutlinedField key={field.name} label={field.label} error={errors[field.name]?.message}>
                  {field.type === 'select' ? (
                    <select
                      className={outlinedControlClass}
                      disabled={field.name === 'route_id' && routesLoading}
                      {...register(field.name, field.rules)}
                    >
                      <option value="">Select {field.label.toLowerCase()}</option>
                      {options.map((option) => (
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
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.vehicles)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Create Vehicle'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
