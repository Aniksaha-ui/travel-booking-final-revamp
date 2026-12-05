import { CircleCheck, CircleX, ImageOff, MapPinned, Package, Tags, UserRound } from 'lucide-react'
import { DrawerTable } from '../../../components/ui/DrawerTable'
import { DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'
import { PackageFeatureBadgeList } from './PackageFeatureBadgeList.jsx'

const pricingColumns = [
  { key: 'tier', label: 'Tier', primary: true, render: (_, index) => `Tier ${index + 1}` },
  {
    key: 'adult',
    label: 'Adult price',
    align: 'right',
    render: (price) => <span className="font-semibold tabular-nums text-slate-900">{price.adultPriceLabel}</span>,
  },
  {
    key: 'child',
    label: 'Child price',
    align: 'right',
    render: (price) => <span className="tabular-nums">{price.childPriceLabel}</span>,
  },
]

function ItemList({ items, emptyText, tone }) {
  const Icon = tone === 'include' ? CircleCheck : CircleX

  if (!items?.length) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-sm text-slate-500">
        {emptyText}
      </p>
    )
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {items.map((item, index) => (
        <li key={`${item}-${index}`} className="flex items-start gap-2.5 px-4 py-2.5 text-sm text-slate-700">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone === 'include' ? 'text-emerald-600' : 'text-rose-500'}`} />
          <span className="min-w-0 break-words">{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** Package profile, trip linkage, inclusions and pricing tiers. */
export function PackageDetailsDrawer({ details, isLoading, onClose, packageItem }) {
  const packageSummary = packageItem ?? details
  const coverage =
    [
      details?.includesMeal ? 'Meal' : null,
      details?.includesHotel ? 'Hotel' : null,
      details?.includesBus ? 'Vehicle' : null,
    ]
      .filter(Boolean)
      .join(', ') || 'Custom'

  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Package details"
      title={packageSummary?.name ?? 'Package details'}
      recordId={details?.id ? `PKG #${details.id}` : undefined}
      subtitle={packageSummary?.tripName ?? details?.trip?.tripName}
      isLoading={isLoading}
      loadingText="Loading package details..."
      width="5xl"
      hero={
        details
          ? {
              icon: Package,
              overline: 'Travel package',
              value: details.name,
              valueClassName: 'text-2xl sm:text-2xl',
              meta: details.description,
              aside: (
                <PackageFeatureBadgeList
                  packageItem={{
                    includesBus: details.includesBus,
                    includesHotel: details.includesHotel,
                    includesMeal: details.includesMeal,
                  }}
                />
              ),
              cover: details.imageUrl ? (
                <img src={details.imageUrl} alt={details.name} className="h-48 w-full object-cover sm:h-56" />
              ) : (
                <div className="flex h-32 flex-col items-center justify-center gap-2 border-b border-slate-100 bg-slate-100 text-xs font-semibold text-slate-500">
                  <ImageOff className="h-5 w-5" />
                  No package image
                </div>
              ),
              stats: [
                { label: 'Pricing tiers', value: details.pricing?.length || 0 },
                { label: 'Included items', value: details.inclusions?.length || 0 },
                { label: 'Excluded items', value: details.exclusions?.length || 0 },
                { label: 'Guide', value: details.guideName },
              ],
            }
          : undefined
      }
      sections={
        details
          ? [
              {
                title: 'Trip information',
                icon: MapPinned,
                items: [
                  { label: 'Trip', value: details.trip?.tripName },
                  { label: 'Route', value: details.trip?.routeName },
                  { label: 'Departure date', value: details.trip?.departureDateLabel },
                  { label: 'Arrival date', value: details.trip?.arrivalDateLabel },
                  { label: 'Departure at', value: details.trip?.departureAt },
                  { label: 'Arrival at', value: details.trip?.arrivalAt },
                ],
              },
              {
                title: 'Guide & coverage',
                icon: UserRound,
                items: [
                  { label: 'Assigned guide', value: details.guideName },
                  { label: 'Coverage', value: coverage },
                ],
              },
            ]
          : []
      }
    >
      {details ? (
        <>
          <div className="grid gap-6 md:grid-cols-2">
            <DrawerSection title="Inclusions">
              <ItemList items={details.inclusions} tone="include" emptyText="No inclusions listed." />
            </DrawerSection>
            <DrawerSection title="Exclusions">
              <ItemList items={details.exclusions} tone="exclude" emptyText="No exclusions listed." />
            </DrawerSection>
          </div>

          <DrawerSection title="Pricing" icon={Tags}>
            <DrawerTable
              columns={pricingColumns}
              rows={details.pricing ?? []}
              minWidth={420}
              emptyMessage="No pricing tiers were returned for this package."
            />
          </DrawerSection>
        </>
      ) : null}
    </RecordDrawer>
  )
}
