import { ExternalLink, Mail, MapPinned, Star } from 'lucide-react'
import { FacilitiesCell } from './FacilitiesCell.jsx'

export const hotelColumns = [
  {
    accessor: 'serial',
    id: 'serial',
    label: 'SL',
    width: '72px',
  },
  {
    id: 'hotel',
    label: 'Hotel',
    render: (hotel) => (
      <div>
        <div className="font-semibold text-slate-900">{hotel.name}</div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Star size={12} className="text-amber-700" />
            {hotel.starRatingLabel}
          </span>
          <span>{hotel.photoCountLabel}</span>
        </div>
      </div>
    ),
    width: '220px',
  },
  {
    id: 'contact',
    label: 'Contact',
    render: (hotel) => (
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-slate-900">
          <Mail size={13} className="text-primary-600" />
          <span className="break-all">{hotel.email}</span>
        </div>
        {hotel.website ? (
          <a
            className="inline-flex items-center gap-2 text-xs font-semibold text-primary-700 hover:text-slate-900"
            href={hotel.website.startsWith('http') ? hotel.website : `https://${hotel.website}`}
            rel="noreferrer"
            target="_blank"
          >
            <ExternalLink size={12} />
            {hotel.websiteHostLabel}
          </a>
        ) : (
          <span className="text-xs text-slate-500">No website listed</span>
        )}
      </div>
    ),
    width: '220px',
  },
  {
    id: 'location',
    label: 'Location',
    render: (hotel) => (
      <div>
        <div className="flex items-start gap-2 text-sm text-slate-900">
          <MapPinned size={13} className="mt-0.5 shrink-0 text-primary-600" />
          <span>{hotel.locationLabel}</span>
        </div>
      </div>
    ),
    width: '220px',
  },
  {
    id: 'rooms',
    label: 'Room Inventory',
    render: (hotel) => (
      <div>
        <div className="font-semibold text-slate-900">{hotel.totalRoomsLabel}</div>
        <div className="mt-1 text-xs text-slate-500">{hotel.roomTypesCountLabel}</div>
      </div>
    ),
    width: '150px',
  },
  {
    id: 'facilities',
    label: 'Facilities',
    render: (hotel) => <FacilitiesCell hotel={hotel} />,
    width: '260px',
  },
]
