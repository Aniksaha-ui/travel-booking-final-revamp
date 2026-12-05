import { BedDouble, Hotel, MapPinned, Star } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'

export function HotelsOverview({ isLoading, metrics }) {
  const metricItems = [
    {
      icon: Hotel,
      label: 'Hotels on Page',
      tone: 'blue',
      value: metrics.totalCountLabel,
    },
    {
      icon: MapPinned,
      label: 'Countries Covered',
      tone: 'cyan',
      value: metrics.countryCountLabel,
    },
    {
      icon: BedDouble,
      label: 'Rooms Mapped',
      tone: 'emerald',
      value: metrics.totalRoomsLabel,
    },
    {
      icon: Star,
      label: 'Average Rating',
      tone: 'amber',
      value: metrics.averageStarLabel,
    },
  ]

  return (
    <MetricGrid>
      {metricItems.map((item) => (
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
