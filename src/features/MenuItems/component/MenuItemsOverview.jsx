import { LayoutPanelLeft, Menu, ShieldCheck, UserRound } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'

export function MenuItemsOverview({ isLoading, metrics }) {
  const items = [
    {
      icon: Menu,
      label: 'Matched Items',
      tone: 'blue',
      value: metrics.totalCountLabel,
    },
    {
      icon: ShieldCheck,
      label: 'Admin Entries',
      tone: 'cyan',
      value: metrics.adminCountLabel,
    },
    {
      icon: UserRound,
      label: 'Guide Entries',
      tone: 'emerald',
      value: metrics.guideCountLabel,
    },
    {
      icon: LayoutPanelLeft,
      label: 'Sidebar Items',
      tone: 'amber',
      value: metrics.sidebarCountLabel,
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
