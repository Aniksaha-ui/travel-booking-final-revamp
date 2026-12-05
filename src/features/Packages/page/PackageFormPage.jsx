import { ImagePlus, Package, Plus, Save, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import { Button, FormSection, PageContainer, PageHeader, PageLoadingState } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { PACKAGE_FORM_DEFAULT_VALUES } from '../constants/packages.constants.jsx'
import usePackageFormOptions from '../hooks/usePackageFormOptions'
import { createPackage, getPackageDetails } from '../service/packagesService'
import { resolveDropdownOptionId, toPackageFormData } from '../utils/packageUtils'
import { packageFieldRules } from '../validation/packageValidation'

const getOptionId = (option) => option.id ?? option.user_id ?? option.guide_id ?? option.trip_id ?? ''
const getOptionLabel = (option) => option.name ?? option.guide_name ?? option.trip_name ?? ''

export default function PackageFormPage({ action = 'add' }) {
  const isEditing = action === 'update'
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const optionsState = usePackageFormOptions()
  const [isLoadingDetails, setIsLoadingDetails] = useState(isEditing)

  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm({
    defaultValues: PACKAGE_FORM_DEFAULT_VALUES,
    mode: 'onBlur',
  })

  const inclusionFields = useFieldArray({ control, name: 'inclusions' })
  const exclusionFields = useFieldArray({ control, name: 'exclusions' })
  const pricingFields = useFieldArray({ control, name: 'pricing' })
  const selectedImage = useWatch({ control, name: 'image' })
  const selectedImageName = selectedImage?.[0]?.name ?? ''

  useEffect(() => {
    if (!isEditing || !id) return undefined

    let mounted = true

    const loadPackage = async () => {
      setIsLoadingDetails(true)

      try {
        const details = await getPackageDetails(id)
        if (!mounted) return

        reset({
          description: details.description === 'No description available.' ? '' : details.description,
          exclusions: details.exclusions?.length ? details.exclusions.map((value) => ({ value })) : [{ value: '' }],
          guide_id: resolveDropdownOptionId(optionsState.guides, details.guideName),
          image: '',
          includes_bus: Boolean(details.includesBus),
          includes_hotel: Boolean(details.includesHotel),
          includes_meal: Boolean(details.includesMeal),
          inclusions: details.inclusions?.length ? details.inclusions.map((value) => ({ value })) : [{ value: '' }],
          name: details.name ?? '',
          pricing: details.pricing?.length
            ? details.pricing.map((tier) => ({
                adult_price: tier.adultPrice ?? '',
                child_price: tier.childPrice ?? '',
              }))
            : [{ adult_price: '', child_price: '' }],
          trip_id: resolveDropdownOptionId(optionsState.trips, details.trip?.tripName),
        })
      } catch (error) {
        if (!mounted) return
        toast.error(error.message || 'Unable to load package details.')
        navigate(APP_ROUTES.packages)
      } finally {
        if (mounted) setIsLoadingDetails(false)
      }
    }

    if (!optionsState.isLoading) {
      void loadPackage()
    }

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, optionsState.guides, optionsState.isLoading, optionsState.trips, reset, toast])

  const onSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        guide_id: resolveDropdownOptionId(optionsState.guides, values.guide_id),
        trip_id: resolveDropdownOptionId(optionsState.trips, values.trip_id),
      }
      await createPackage(toPackageFormData(payload))
      toast.success(isEditing ? 'Package updated successfully.' : 'Package created successfully.')
      navigate(APP_ROUTES.packages)
    } catch (error) {
      toast.error(error.message || 'Unable to save package.')
    }
  }

  if (isLoadingDetails) {
    return <PageLoadingState message="Loading package form..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Package}
        eyebrow="Catalog"
        title={isEditing ? 'Update Package' : 'Create Package'}
        description="Define package profile, linked trip, assigned guide, inclusions, exclusions, and pricing tiers."
        backTo={APP_ROUTES.packages}
        backLabel="Back to packages"
      />

      <form className="flex flex-col gap-5" encType="multipart/form-data" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormSection
          title="Package Information"
          description="Set the package identity, trip schedule, guide assignment, and cover media."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="crud-field md:col-span-2">
              <span>Package Name</span>
              <input type="text" placeholder="Enter package name" {...register('name', packageFieldRules.name)} />
              {errors.name ? <small>{errors.name.message}</small> : null}
            </label>

            <label className="crud-field">
              <span>Trip</span>
              <select {...register('trip_id', packageFieldRules.trip_id)} disabled={optionsState.isLoading}>
                <option value="">Select trip</option>
                {optionsState.trips.map((trip) => (
                  <option key={getOptionId(trip)} value={getOptionId(trip)}>
                    {getOptionLabel(trip)}
                  </option>
                ))}
              </select>
              {errors.trip_id ? <small>{errors.trip_id.message}</small> : null}
            </label>

            <label className="crud-field">
              <span>Guide</span>
              <select {...register('guide_id')} disabled={optionsState.isLoading}>
                <option value="">Select guide</option>
                {optionsState.guides.map((guide) => (
                  <option key={getOptionId(guide)} value={getOptionId(guide)}>
                    {getOptionLabel(guide)}
                  </option>
                ))}
              </select>
            </label>

            <label className="crud-field md:col-span-2">
              <span>Description</span>
              <textarea
                placeholder="Describe what makes this package valuable to a traveler."
                rows={4}
                {...register('description', packageFieldRules.description)}
              />
              {errors.description ? <small>{errors.description.message}</small> : null}
            </label>

            <div className="crud-field md:col-span-2">
              <span>Package Image</span>
              <div className="package-form-file">
                <div className="package-form-file__icon">
                  <ImagePlus size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p>{selectedImageName || 'Choose a package image'}</p>
                  <span>PNG or JPEG cover image</span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg"
                    className="package-form-file__input"
                    {...register('image', isEditing ? {} : packageFieldRules.image)}
                  />
                </div>
              </div>
              {errors.image ? <small>{errors.image.message}</small> : null}
            </div>
          </div>

          <div className="package-form-toggles mt-4">
            <label>
              <input type="checkbox" {...register('includes_bus')} />
              <span>Includes Vehicle</span>
            </label>
            <label>
              <input type="checkbox" {...register('includes_hotel')} />
              <span>Includes Hotel</span>
            </label>
            <label>
              <input type="checkbox" {...register('includes_meal')} />
              <span>Includes Meal</span>
            </label>
          </div>
        </FormSection>

        <div className="grid gap-5 lg:grid-cols-2">
          <FormSection title="Inclusions" description="List everything included in the package fare.">
            <div className="space-y-3">
              {inclusionFields.fields.map((field, index) => (
                <div key={field.id} className="package-form-inline-row">
                  <label className="crud-field">
                    <span>Inclusion {index + 1}</span>
                    <input
                      type="text"
                      placeholder="Airport pickup, breakfast, guide support..."
                      {...register(`inclusions.${index}.value`, packageFieldRules.inclusion)}
                    />
                    {errors.inclusions?.[index]?.value ? <small>{errors.inclusions[index].value.message}</small> : null}
                  </label>
                  <button
                    type="button"
                    className="package-form-remove-button"
                    disabled={inclusionFields.fields.length === 1}
                    onClick={() => inclusionFields.remove(index)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <Button variant="soft" size="sm" icon={Plus} onClick={() => inclusionFields.append({ value: '' })}>
                Add Inclusion
              </Button>
            </div>
          </FormSection>

          <FormSection title="Exclusions" description="List items not covered in the package fare.">
            <div className="space-y-3">
              {exclusionFields.fields.map((field, index) => (
                <div key={field.id} className="package-form-inline-row">
                  <label className="crud-field">
                    <span>Exclusion {index + 1}</span>
                    <input
                      type="text"
                      placeholder="Visa fee, personal shopping, room service..."
                      {...register(`exclusions.${index}.value`, packageFieldRules.exclusion)}
                    />
                    {errors.exclusions?.[index]?.value ? <small>{errors.exclusions[index].value.message}</small> : null}
                  </label>
                  <button
                    type="button"
                    className="package-form-remove-button"
                    disabled={exclusionFields.fields.length === 1}
                    onClick={() => exclusionFields.remove(index)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <Button variant="soft" size="sm" icon={Plus} onClick={() => exclusionFields.append({ value: '' })}>
                Add Exclusion
              </Button>
            </div>
          </FormSection>
        </div>

        <FormSection title="Pricing Details" description="Add adult and child pricing tiers.">
          <div className="space-y-3">
            {pricingFields.fields.map((field, index) => (
              <div key={field.id} className="package-form-pricing-row">
                <label className="crud-field">
                  <span>Adult Price</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    {...register(`pricing.${index}.adult_price`, packageFieldRules.adult_price)}
                  />
                  {errors.pricing?.[index]?.adult_price ? (
                    <small>{errors.pricing[index].adult_price.message}</small>
                  ) : null}
                </label>
                <label className="crud-field">
                  <span>Child Price</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    {...register(`pricing.${index}.child_price`, packageFieldRules.child_price)}
                  />
                  {errors.pricing?.[index]?.child_price ? (
                    <small>{errors.pricing[index].child_price.message}</small>
                  ) : null}
                </label>
                <button
                  type="button"
                  className="package-form-remove-button"
                  disabled={pricingFields.fields.length === 1}
                  onClick={() => pricingFields.remove(index)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <Button
              variant="soft"
              size="sm"
              icon={Plus}
              onClick={() => pricingFields.append({ adult_price: '', child_price: '' })}
            >
              Add Pricing Tier
            </Button>
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.packages)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Package' : 'Create Package'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
