import { CheckCheck, CreditCard, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Button,
  FormActions,
  FormSection,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
  PreviewField,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { ONLINE_PAYMENT_FOR_OPTIONS, ONLINE_PAYMENT_STATUS_OPTIONS } from '../constants/onlinePaymentConfig.constants'
import {
  createOnlinePaymentConfiguration,
  getOnlinePaymentConfigurationById,
  updateOnlinePaymentConfiguration,
} from '../service/onlinePaymentConfigService'
import {
  buildOnlinePaymentFormData,
  buildOnlinePaymentFormState,
  formatPaymentForLabel,
  getOnlinePaymentStatusMeta,
} from '../utils/onlinePaymentConfigUtils'

export default function OnlinePaymentConfigFormPage({ action = 'add' }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { id } = useParams()
  const isEditing = action === 'update'
  const [formData, setFormData] = useState(buildOnlinePaymentFormState())
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isEditing || !id) {
      return undefined
    }

    let mounted = true

    const loadConfiguration = async () => {
      setIsLoading(true)

      try {
        const configuration = await getOnlinePaymentConfigurationById(id)

        if (!mounted) {
          return
        }

        setFormData(buildOnlinePaymentFormState(configuration))
      } catch (error) {
        if (!mounted) {
          return
        }

        toast.error(error.message || 'Unable to load online payment configuration.')
        navigate(APP_ROUTES.onlinePaymentConfig)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void loadConfiguration()

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, toast])

  const updateField = (name, value) => {
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.payment_for) {
      toast.error('Please select a payment flow.')
      return
    }

    try {
      setIsSubmitting(true)
      const payload = buildOnlinePaymentFormData(formData, isEditing ? id : undefined)

      if (isEditing) {
        await updateOnlinePaymentConfiguration(payload)
        toast.success('Online payment configuration updated successfully.')
      } else {
        await createOnlinePaymentConfiguration(payload)
        toast.success('Online payment configuration created successfully.')
      }

      navigate(APP_ROUTES.onlinePaymentConfig)
    } catch (error) {
      toast.error(error.message || `Unable to ${isEditing ? 'update' : 'create'} online payment configuration.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <PageLoadingState message="Loading online payment configuration..." />
  }

  const statusMeta = getOnlinePaymentStatusMeta(formData.online_payment)

  return (
    <PageContainer>
      <PageHeader
        icon={CreditCard}
        eyebrow="Settings"
        title={isEditing ? 'Update Payment Configuration' : 'Add Payment Configuration'}
        description="Control whether SSLCommerz is active for each booking flow without touching code or database records manually."
        backTo={APP_ROUTES.onlinePaymentConfig}
        backLabel="Back to configurations"
        meta={<PageHeaderMeta className={statusMeta.badgeClassName}>{statusMeta.label}</PageHeaderMeta>}
      />

      <form className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_360px]" onSubmit={handleSubmit}>
        <FormSection
          title="Configuration Setup"
          description="Choose the booking flow this rule applies to and decide whether online payment is available."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="crud-field">
              <span>Payment For</span>
              <select
                name="payment_for"
                value={formData.payment_for}
                onChange={(event) => updateField('payment_for', event.target.value)}
              >
                <option value="">Select payment flow</option>
                {ONLINE_PAYMENT_FOR_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="crud-field">
              <span>Online Payment</span>
              <select
                name="online_payment"
                value={formData.online_payment}
                onChange={(event) => updateField('online_payment', event.target.value)}
              >
                {ONLINE_PAYMENT_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <FormActions>
            <Button variant="secondary" onClick={() => navigate(APP_ROUTES.onlinePaymentConfig)}>
              Cancel
            </Button>
            <Button type="submit" icon={Save} loading={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Configuration' : 'Create Configuration'}
            </Button>
          </FormActions>
        </FormSection>

        <div className="space-y-5">
          <FormSection
            title="Rule Preview"
            description="A quick summary of how this configuration will behave after saving."
          >
            <div className="space-y-3">
              <PreviewField label="Payment Flow">{formatPaymentForLabel(formData.payment_for)}</PreviewField>
              <PreviewField label="Availability">
                {statusMeta.label}
                <p className="mt-1 text-sm font-normal leading-6 text-slate-500">{statusMeta.description}</p>
              </PreviewField>
            </div>
          </FormSection>

          <FormSection
            title="Ops Note"
            description="Use one record per payment flow so support and finance teams can clearly see what is live."
          >
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-500">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
                  <CheckCheck size={16} />
                </span>
                <p>
                  Enabling online payment here makes that booking flow eligible for gateway-based checkout. Disabling it
                  keeps the flow available, but customers will need an offline payment method instead.
                </p>
              </div>
            </div>
          </FormSection>
        </div>
      </form>
    </PageContainer>
  )
}
