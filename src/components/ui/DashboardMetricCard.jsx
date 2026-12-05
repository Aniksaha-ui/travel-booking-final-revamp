import { MetricCard } from './MetricCard'

/** Backwards-compatible alias used by feature overviews ({ label, value, icon, tone }). */
export function DashboardMetricCard(props) {
  return <MetricCard {...props} />
}
