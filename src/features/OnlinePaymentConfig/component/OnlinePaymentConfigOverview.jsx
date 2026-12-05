import { Ban, CheckCheck, CreditCard, Layers3 } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'

export function OnlinePaymentConfigOverview({ isLoading, metrics }) {
  const items = [
    {
      icon: CreditCard,
      label: 'Configurations',
      tone: 'blue',
      value: metrics.totalCountLabel,
    },
    {
      icon: CheckCheck,
      label: 'Enabled',
      tone: 'emerald',
      value: metrics.enabledCountLabel,
    },
    {
      icon: Ban,
      label: 'Disabled',
      tone: 'amber',
      value: metrics.disabledCountLabel,
    },
    {
      icon: Layers3,
      label: 'Payment Flows',
      tone: 'cyan',
      value: metrics.paymentFlowCountLabel,
    },
  ]

  return (
    <MetricGrid>
      {items.map((item) => (
        <DashboardMetricCard
          key={item.label}
          icon={item.icon}
          label={item.label}
          tone={item.tone}
          value={isLoading ? '...' : item.value}
        />
      ))}
    </MetricGrid>
  )
}
