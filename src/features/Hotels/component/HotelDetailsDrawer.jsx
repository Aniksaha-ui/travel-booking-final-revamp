import { BedDouble, ExternalLink, Hotel, Image, Mail, Sparkles, Star, UsersRound } from 'lucide-react'
import { Badge } from '../../../components/ui/Badge'
import { buttonClassName } from '../../../components/ui/buttonStyles'
import { DrawerTable } from '../../../components/ui/DrawerTable'
import { DetailsGrid, DrawerSection, RecordDrawer } from '../../../components/ui/RecordDrawer'
import { HOTELS_EMPTY_STATE } from '../constants/hotels.constants'

const toWebsiteUrl = (website) => (website.startsWith('http') ? website : `https://${website}`)

const priceColumns = [
  { key: 'season', label: 'Season', primary: true, render: (price) => price.seasonLabel },
  {
    key: 'rate',
    label: 'Rate / night',
    align: 'right',
    render: (price) => <span className="font-semibold tabular-nums text-slate-900">{price.pricePerNightLabel}</span>,
  },
]

function RoomCard({ room }) {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900">{room.typeName}</p>
          <p className="mt-0.5 text-xs text-slate-500">{room.priceCountLabel}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="primary">
            <UsersRound className="h-3 w-3" />
            {room.maxOccupancyLabel}
          </Badge>
          <Badge tone="neutral">{room.totalRoomsLabel}</Badge>
        </div>
      </header>
      <div className="space-y-4 p-4 sm:p-5">
        <DetailsGrid
          items={[
            { label: 'Room size', value: room.roomSizeLabel },
            {
              label: 'Amenities',
              value: room.amenitiesList.length ? room.amenitiesList.join(', ') : HOTELS_EMPTY_STATE.noFacilities,
            },
          ]}
        />
        <DrawerTable
          columns={priceColumns}
          rows={room.prices}
          minWidth={360}
          emptyMessage="No seasonal pricing available."
        />
      </div>
    </article>
  )
}

/** Supplier profile, facilities, links and room pricing for one hotel. */
export function HotelDetailsDrawer({ error, fallbackHotel, hotel, isLoading, onClose }) {
  if (!fallbackHotel && !isLoading && !error) {
    return null
  }

  const activeHotel = hotel?.id ? hotel : fallbackHotel
  // List rows (the fallback while details load) carry no rooms, so the body waits for details.
  const isReady = Boolean(activeHotel) && !isLoading && !error
  const hasEmail = activeHotel && activeHotel.email !== HOTELS_EMPTY_STATE.noEmail

  return (
    <RecordDrawer
      open
      onClose={onClose}
      eyebrow="Hotel details"
      title={activeHotel?.name || 'Hotel'}
      badge={
        <Badge tone="warning" className="px-2.5 py-1 font-semibold">
          <Star className="h-3 w-3" />
          {activeHotel?.starRatingLabel || '—'}
        </Badge>
      }
      recordId={activeHotel?.id ? `HTL #${activeHotel.id}` : undefined}
      isLoading={isLoading}
      loadingText="Loading hotel details..."
      error={error}
      width="5xl"
      hero={
        isReady
          ? {
              icon: Hotel,
              overline: 'Room capacity',
              value: activeHotel.totalRoomsLabel,
              meta: [activeHotel.locationLabel, activeHotel.websiteHostLabel].filter(Boolean).join(' · '),
              stats: [
                { label: 'Room types', value: activeHotel.roomTypesCountLabel },
                { label: 'Facilities', value: activeHotel.facilitiesCount },
                { label: 'Photos', value: activeHotel.photosLabel },
                { label: 'Rating', value: activeHotel.starRatingLabel },
              ],
            }
          : undefined
      }
      details={
        isReady
          ? [
              { label: 'Hotel name', value: activeHotel.name },
              { label: 'Email', value: activeHotel.email },
              { label: 'Location', value: activeHotel.locationLabel },
              { label: 'Website', value: activeHotel.websiteHostLabel },
              {
                label: 'Description',
                value: <span className="leading-6">{activeHotel.description}</span>,
                fullWidth: true,
              },
            ]
          : []
      }
    >
      {isReady ? (
        <>
          <DrawerSection title="Facilities" icon={Sparkles}>
            <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              {activeHotel.facilitiesList.length ? (
                activeHotel.facilitiesList.map((facility) => (
                  <Badge key={facility} tone="info" className="px-2.5 py-1">
                    {facility}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-slate-500">{HOTELS_EMPTY_STATE.noFacilities}</p>
              )}
            </div>
          </DrawerSection>

          <DrawerSection title="Contact & media" icon={Image}>
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap gap-2">
                <a
                  className={buttonClassName({
                    variant: 'secondary',
                    size: 'sm',
                    className: !hasEmail && 'pointer-events-none opacity-50',
                  })}
                  href={hasEmail ? `mailto:${activeHotel.email}` : undefined}
                  aria-disabled={!hasEmail}
                >
                  <Mail className="h-4 w-4" />
                  Email hotel
                </a>
                <a
                  className={buttonClassName({
                    variant: 'secondary',
                    size: 'sm',
                    className: !activeHotel.website && 'pointer-events-none opacity-50',
                  })}
                  href={activeHotel.website ? toWebsiteUrl(activeHotel.website) : undefined}
                  aria-disabled={!activeHotel.website}
                  rel="noreferrer"
                  target="_blank"
                >
                  <ExternalLink className="h-4 w-4" />
                  Visit website
                </a>
              </div>
              {activeHotel.photos.length ? (
                <ul className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
                  {activeHotel.photos.map((photo) => (
                    <li key={photo.id}>
                      <a
                        className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-primary-700"
                        href={photo.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <span className="truncate">{photo.label}</span>
                        <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">{HOTELS_EMPTY_STATE.noPhotos}</p>
              )}
            </div>
          </DrawerSection>

          <DrawerSection
            title="Room inventory"
            icon={BedDouble}
            description="Room types with occupancy and seasonal rates."
          >
            {activeHotel.rooms.length ? (
              <div className="space-y-4">
                {activeHotel.rooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
                {HOTELS_EMPTY_STATE.noRooms}
              </div>
            )}
          </DrawerSection>
        </>
      ) : null}
    </RecordDrawer>
  )
}
