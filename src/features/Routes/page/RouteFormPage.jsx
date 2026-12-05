import { MapPinned, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Button, FormSection, OutlinedField, PageContainer, PageHeader, outlinedControlClass } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { routeFields } from '../constants/routes.constants.jsx'
import { routesApi } from '../service/routesService'

export default function RouteFormPage() {
  const navigate = useNavigate()
  const toast = useToast()

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm({
    defaultValues: {
      destination: '',
      origin: '',
      route_name: '',
    },
    mode: 'onBlur',
  })

  const onSubmit = async (values) => {
    try {
      await routesApi.create(values)
      toast.success('Route created successfully.')
      navigate(APP_ROUTES.routes)
    } catch (error) {
      toast.error(error.message || 'Unable to create route.')
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={MapPinned}
        eyebrow="Operations"
        title="Add New Route"
        description="Define a travel corridor with origin, destination, and display route name."
        backTo={APP_ROUTES.routes}
        backLabel="Back to routes"
      />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormSection title="Route Information" description="Enter the origin, destination, and route title.">
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            {routeFields.map((field) => (
              <OutlinedField
                key={field.name}
                label={field.label}
                error={errors[field.name]?.message}
                className={field.name === 'route_name' ? 'sm:col-span-2' : undefined}
              >
                <input
                  type={field.type ?? 'text'}
                  placeholder={field.placeholder}
                  className={outlinedControlClass}
                  {...register(field.name, field.rules)}
                />
              </OutlinedField>
            ))}
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.routes)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Create Route'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
