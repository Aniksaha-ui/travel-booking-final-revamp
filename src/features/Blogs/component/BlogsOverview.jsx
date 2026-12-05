import { Archive, CheckCheck, FileText, UsersRound } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'

export function BlogsOverview({ isLoading, metrics }) {
  const items = [
    {
      icon: FileText,
      label: 'Total Posts',
      tone: 'blue',
      value: metrics.totalCountLabel,
    },
    {
      icon: CheckCheck,
      label: 'Published',
      tone: 'emerald',
      value: metrics.publishedCountLabel,
    },
    {
      icon: Archive,
      label: 'Archived',
      tone: 'amber',
      value: metrics.archivedCountLabel,
    },
    {
      icon: UsersRound,
      label: 'Authors',
      tone: 'cyan',
      value: metrics.authorCountLabel,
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
