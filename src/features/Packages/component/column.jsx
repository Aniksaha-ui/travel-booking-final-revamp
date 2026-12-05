import { PackageFeatureBadgeList } from './PackageFeatureBadgeList.jsx'

export const packageColumns = [
  {
    id: 'package',
    label: 'Package',
    render: (item) => (
      <div>
        <div className="font-semibold text-slate-900">{item.name}</div>
        <div className="mt-1 text-xs text-slate-500">Package #{item.id}</div>
      </div>
    ),
    width: '240px',
  },
  {
    accessor: 'tripName',
    id: 'trip',
    label: 'Trip',
    width: '220px',
  },
  {
    defaultHidden: true,
    id: 'description',
    label: 'Description',
    render: (item) => <span className="text-slate-600">{item.descriptionPreview}</span>,
    width: '320px',
  },
  {
    id: 'services',
    label: 'Included Services',
    render: (item) => <PackageFeatureBadgeList packageItem={item} />,
    sortable: false,
    width: '260px',
  },
  {
    accessor: 'pricingCountLabel',
    id: 'pricing',
    label: 'Pricing',
    width: '130px',
  },
]
