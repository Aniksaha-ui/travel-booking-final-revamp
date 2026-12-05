import { CircleCheck, CircleX, ImageOff, MapPinned, Package, Tags, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Alert,
  DashboardSection,
  DrawerTable,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { PackageFeatureBadgeList } from '../component/PackageFeatureBadgeList.jsx'
import { getPackageDetails } from '../service/packagesService'

const pricingColumns = [
  { key: 'tier', label: 'Tier', primary: true, render: (_, index) => `Tier ${index + 1}` },
  {
    key: 'adult',
    label: 'Adult Price',
    align: 'right',
    render: (price) => <span className="font-semibold tabular-nums text-slate-900">{price.adultPriceLabel}</span>,
  },
  {
    key: 'child',
    label: 'Child Price',
    align: 'right',
    render: (price) => <span className="tabular-nums text-slate-700">{price.childPriceLabel}</span>,
  },
]

function BulletList({ emptyText, items, tone }) {
  const Icon = tone === 'include' ? CircleCheck : CircleX

  if (!items?.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
        {emptyText}
      </p>
    )
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-start gap-2.5 px-4 py-2.5 text-sm text-slate-700">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone === 'include' ? 'text-emerald-600' : 'text-rose-500'}`} />
          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  )
}

export default function PackageDetailsPage() {
  const { id } = useParams()
  const toast = useToast()
  const [details, setDetails] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    const loadDetails = async () => {
      setIsLoading(true)
      setError('')

      try {
        const result = await getPackageDetails(id)
        if (mounted) setDetails(result)
      } catch (loadError) {
        if (!mounted) return
        const message = loadError.message || 'Unable to load package details.'
        setError(message)
        toast.error(message)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    if (id) {
      void loadDetails()
    }

    return () => {
      mounted = false
    }
  }, [id, toast])

  if (isLoading) {
    return <PageLoadingState message="Loading package details..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Package}
        eyebrow="Catalog"
        title={details?.name ?? `Package #${id}`}
        description={details?.description ?? 'Full package breakdown including facilities, itinerary trip, inclusions, and pricing.'}
        backTo={APP_ROUTES.packages}
        backLabel="Back to packages"
        meta={<PageHeaderMeta icon={Package}>PKG #{details?.id || id}</PageHeaderMeta>}
      />

      <Alert>{error}</Alert>

      {details ? (
        <>
          <MetricGrid columns={4}>
            <MetricCard title="Pricing Tiers" value={details.pricing?.length || 0} icon={Tags} tone="blue" />
            <MetricCard title="Inclusions" value={details.inclusions?.length || 0} icon={CircleCheck} tone="emerald" />
            <MetricCard title="Exclusions" value={details.exclusions?.length || 0} icon={CircleX} tone="rose" />
            <MetricCard title="Assigned Guide" value={details.guideName} icon={UserRound} tone="amber" />
          </MetricGrid>

          <div className="grid gap-5 lg:grid-cols-3">
            <DashboardSection
              title="Package Overview"
              icon={<Package className="text-primary-600" />}
              className="lg:col-span-2"
              bodyClassName="p-4 sm:p-5 space-y-4"
            >
              {details.imageUrl ? (
                <img
                  src={details.imageUrl}
                  alt={details.name}
                  className="h-56 w-full rounded-xl object-cover sm:h-72"
                />
              ) : (
                <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                  <ImageOff className="h-5 w-5" />
                  No package image
                </div>
              )}

              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900">Provided Facilities</h4>
                <PackageFeatureBadgeList
                  packageItem={{
                    includesBus: details.includesBus,
                    includesHotel: details.includesHotel,
                    includesMeal: details.includesMeal,
                  }}
                />
              </div>

              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-slate-900">Description</h4>
                <p className="text-sm leading-6 text-slate-600">{details.description}</p>
              </div>
            </DashboardSection>

            <DashboardSection
              title="Trip Info"
              icon={<MapPinned className="text-primary-600" />}
              bodyClassName="p-4 sm:p-5"
            >
              <dl className="divide-y divide-slate-100 text-sm">
                {[
                  ['Trip', details.trip?.tripName],
                  ['Route', details.trip?.routeName],
                  ['Departure Date', details.trip?.departureDateLabel],
                  ['Arrival Date', details.trip?.arrivalDateLabel],
                  ['Departure At', details.trip?.departureAt],
                  ['Arrival At', details.trip?.arrivalAt],
                  ['Assigned Guide', details.guideName],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="text-right font-semibold text-slate-900">{value || '—'}</dd>
                  </div>
                ))}
              </dl>
            </DashboardSection>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <DashboardSection
              title="Inclusions"
              icon={<CircleCheck className="text-emerald-600" />}
              bodyClassName="p-4 sm:p-5"
            >
              <BulletList items={details.inclusions} tone="include" emptyText="No inclusions listed." />
            </DashboardSection>

            <DashboardSection
              title="Exclusions"
              icon={<CircleX className="text-rose-600" />}
              bodyClassName="p-4 sm:p-5"
            >
              <BulletList items={details.exclusions} tone="exclude" emptyText="No exclusions listed." />
            </DashboardSection>
          </div>

          <DashboardSection
            title="Pricing Tiers"
            icon={<Tags className="text-primary-600" />}
            bodyClassName="p-4 sm:p-5"
          >
            <DrawerTable
              columns={pricingColumns}
              rows={details.pricing ?? []}
              minWidth={420}
              emptyMessage="No pricing tiers were returned for this package."
            />
          </DashboardSection>
        </>
      ) : null}
    </PageContainer>
  )
}
