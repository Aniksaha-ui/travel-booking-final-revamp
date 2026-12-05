import { BusFront, Hotel, MapPinned, Package, UtensilsCrossed } from 'lucide-react'
import { useMemo } from 'react'
import { DashboardMetricCard, MetricGrid } from '../../../components/ui'
import { DashboardSection } from '../../../components/ui/DashboardSection'
import { buildPackageMetrics } from '../utils/packageUtils'

export function PackageManagementOverview({ packages }) {
  const metrics = useMemo(() => buildPackageMetrics(packages), [packages])

  const summaryItems = [
    {
      icon: Package,
      label: 'Packages in View',
      tone: 'blue',
      value: metrics.totalPackagesLabel,
    },
    {
      icon: MapPinned,
      label: 'Linked Trips',
      tone: 'cyan',
      value: metrics.uniqueTripsLabel,
    },
    {
      icon: UtensilsCrossed,
      label: 'Meal Included',
      tone: 'amber',
      value: metrics.withMealLabel,
    },
    {
      icon: Hotel,
      label: 'Hotel Included',
      tone: 'emerald',
      value: metrics.withHotelLabel,
    },
  ]

  return (
    <>
      <MetricGrid>
        {summaryItems.map((item) => (
          <DashboardMetricCard
            key={item.label}
            icon={item.icon}
            label={item.label}
            tone={item.tone}
            value={item.value}
          />
        ))}
      </MetricGrid>

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)]">
        <DashboardSection
          title="Service Coverage"
          icon={<BusFront size={16} className="text-primary-600" />}
          bodyClassName="border-t border-slate-200 p-4 sm:p-5"
        >
          <div className="space-y-4">
            {metrics.serviceMix.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900">{item.label}</span>
                  <span className="text-xs font-bold text-slate-500">
                    {item.count} / {metrics.totalPackages}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-2 rounded-full ${item.accentClassName}`} style={{ width: `${item.ratio}%` }} />
                </div>
              </div>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="Portfolio Snapshot"
          icon={<Package size={16} className="text-emerald-600" />}
          bodyClassName="border-t border-slate-200"
        >
          <div className="divide-y divide-slate-100">
            <div className="px-5 py-4">
              <p className="text-[11px] font-bold uppercase text-primary-600">Guided Packages</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{metrics.guidedPackagesLabel}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[11px] font-bold uppercase text-primary-600">Vehicle Included</p>
              <p className="mt-2 text-lg font-semibold text-slate-900">{metrics.withVehicleLabel}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-[11px] font-bold uppercase text-primary-600">Trip Coverage</p>
              <p className="mt-2 text-sm font-semibold text-slate-700">
                {metrics.uniqueTrips} unique trips represented in the current result set.
              </p>
            </div>
          </div>
        </DashboardSection>
      </section>
    </>
  )
}
