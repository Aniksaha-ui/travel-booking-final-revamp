import { BadgeCheck, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'

export function UsersOverview({ isLoading, metrics }) {
  const items = [
    {
      icon: UsersRound,
      label: 'Accounts',
      tone: 'blue',
      value: metrics.totalCountLabel,
    },
    {
      icon: ShieldCheck,
      label: 'Admin Roles',
      tone: 'cyan',
      value: metrics.adminCountLabel,
    },
    {
      icon: UserRound,
      label: 'Team Accounts',
      tone: 'emerald',
      value: metrics.teamCountLabel,
    },
    {
      icon: BadgeCheck,
      label: 'Verified',
      tone: 'amber',
      value: metrics.verifiedCountLabel,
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
