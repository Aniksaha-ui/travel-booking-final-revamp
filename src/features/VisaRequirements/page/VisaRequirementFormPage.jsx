import { ClipboardCheck, FileText, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Button, Loader, OutlinedField, outlinedControlClass, PageContainer, PageHeader } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { fetchVisaRequirementById, fetchVisaTypeOptions, visaRequirementsApi } from '../service/visaRequirementsService'
import { buildVisaRequirementPayload, toVisaRequirementValues } from '../utils/visaRequirementsUtils'

const initialValues = {
  visa_type_id: '',
  document_name: '',
  instructions: '',
  is_required: true,
  allow_multiple: false,
  sort_order: 0,
}

const optionLabel = (type) =>
  type.country_name
    ? `${type.country_name} — ${type.visa_name || type.visa_title}`
    : type.visa_name || type.visa_title || `Visa type ${type.id}`

function ToggleCard({ title, description, inputProps }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-primary-200 has-[:checked]:border-primary-200 has-[:checked]:bg-primary-50/40">
      <input className="mt-0.5 h-4 w-4 rounded border-slate-300" type="checkbox" {...inputProps} />
      <span>
        <strong className="block text-sm font-semibold text-slate-900">{title}</strong>
        <small className="mt-0.5 block text-xs text-slate-500">{description}</small>
      </span>
    </label>
  )
}

export default function VisaRequirementFormPage({ action }) {
  const isEdit = action === 'update'
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [visaTypes, setVisaTypes] = useState([])
  const [loading, setLoading] = useState(isEdit)
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: initialValues })

  useEffect(() => {
    let active = true

    ;(async () => {
      try {
        const [types, requirement] = await Promise.all([
          fetchVisaTypeOptions(),
          isEdit ? fetchVisaRequirementById(id) : Promise.resolve(null),
        ])
        if (!active) return
        setVisaTypes(types)
        if (requirement) reset(toVisaRequirementValues(requirement))
      } catch (error) {
        toast.error(error.message || 'Unable to load form data.')
        if (isEdit) navigate(APP_ROUTES.visaRequirements)
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [id, isEdit, navigate, reset, toast])

  const submit = async (values) => {
    try {
      const payload = buildVisaRequirementPayload(values)
      if (isEdit) await visaRequirementsApi.update(id, payload)
      else await visaRequirementsApi.create(payload)
      toast.success(`Visa requirement ${isEdit ? 'updated' : 'created'} successfully.`)
      navigate(APP_ROUTES.visaRequirements)
    } catch (error) {
      toast.error(error.message || 'Unable to save visa requirement.')
    }
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        icon={ClipboardCheck}
        eyebrow="Visa services"
        title={isEdit ? 'Update Visa Requirement' : 'New Visa Requirement'}
        description="Configure document collection rules for a visa offering."
        backTo={APP_ROUTES.visaRequirements}
        backLabel="Back to requirements"
      />

      <form onSubmit={handleSubmit(submit)} className="card overflow-hidden" noValidate>
        <div className="flex gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-50 text-primary-600">
            <FileText size={18} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Document configuration</h2>
            <p className="mt-0.5 text-sm text-slate-500">Choose the visa type and set its document rules.</p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {loading ? (
            <div className="grid place-items-center py-14">
              <Loader size="md" />
            </div>
          ) : (
            <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <OutlinedField label="Visa Type" error={errors.visa_type_id?.message}>
                  <select
                    className={outlinedControlClass}
                    {...register('visa_type_id', { required: 'Visa type is required.' })}
                  >
                    <option value="">Select visa type</option>
                    {visaTypes.map((type) => (
                      <option key={type.id} value={String(type.id)}>
                        {optionLabel(type)}
                      </option>
                    ))}
                  </select>
                </OutlinedField>
              </div>
              <OutlinedField label="Document Name" error={errors.document_name?.message}>
                <input
                  className={outlinedControlClass}
                  placeholder="e.g. Passport bio page"
                  {...register('document_name', {
                    required: 'Document name is required.',
                    validate: (value) => value.trim() !== '' || 'Document name is required.',
                  })}
                />
              </OutlinedField>
              <OutlinedField label="Display Order" error={errors.sort_order?.message}>
                <input
                  className={outlinedControlClass}
                  type="number"
                  min="0"
                  {...register('sort_order', { min: { value: 0, message: 'Order cannot be negative.' } })}
                />
              </OutlinedField>
              <div className="md:col-span-2">
                <OutlinedField label="Instructions">
                  <textarea
                    rows={4}
                    className="w-full resize-y border-0 bg-transparent p-0 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                    placeholder="Explain acceptable document format or any special conditions."
                    {...register('instructions')}
                  />
                </OutlinedField>
              </div>
              <ToggleCard
                title="Required document"
                description="Applicants must supply this document."
                inputProps={register('is_required')}
              />
              <ToggleCard
                title="Allow multiple uploads"
                description="Applicants can attach more than one file."
                inputProps={register('allow_multiple')}
              />
            </div>
          )}
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.visaRequirements)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting} disabled={loading}>
            {isSubmitting ? 'Saving...' : 'Save Requirement'}
          </Button>
        </footer>
      </form>
    </PageContainer>
  )
}
