import { BedDouble, Hotel, Plus, Save, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../../components/common/Toaster'
import {
  Button,
  FormSection,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
  PageLoadingState,
} from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { createEmptyHotelPrice, createEmptyHotelRoom } from '../constants/hotels.constants'
import { createHotel, getHotelDetails, updateHotel } from '../service/hotelsService'
import { buildHotelFormData, buildHotelFormState } from '../utils/hotelsUtils'

export default function HotelFormPage({ action = 'add' }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { id } = useParams()
  const isEditing = action === 'update'
  const [formData, setFormData] = useState(buildHotelFormState())
  const [isLoading, setIsLoading] = useState(isEditing)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isEditing || !id) {
      return undefined
    }

    let mounted = true

    const loadHotel = async () => {
      setIsLoading(true)

      try {
        const hotel = await getHotelDetails(id)

        if (!mounted) {
          return
        }

        setFormData(buildHotelFormState(hotel))
      } catch (error) {
        if (!mounted) {
          return
        }

        toast.error(error.message || 'Unable to load hotel details.')
        navigate(APP_ROUTES.hotels)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void loadHotel()

    return () => {
      mounted = false
    }
  }, [id, isEditing, navigate, toast])

  const updateField = (name, value) => {
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }))
  }

  const updateRoomField = (roomIndex, field, value) => {
    setFormData((currentData) => ({
      ...currentData,
      rooms: currentData.rooms.map((room, index) =>
        index === roomIndex
          ? {
              ...room,
              [field]: value,
            }
          : room,
      ),
    }))
  }

  const updateRoomPriceField = (roomIndex, priceIndex, field, value) => {
    setFormData((currentData) => ({
      ...currentData,
      rooms: currentData.rooms.map((room, index) =>
        index === roomIndex
          ? {
              ...room,
              prices: room.prices.map((price, nestedIndex) =>
                nestedIndex === priceIndex
                  ? {
                      ...price,
                      [field]: value,
                    }
                  : price,
              ),
            }
          : room,
      ),
    }))
  }

  const addRoom = () => {
    setFormData((currentData) => ({
      ...currentData,
      rooms: [...currentData.rooms, createEmptyHotelRoom()],
    }))
  }

  const removeRoom = (roomIndex) => {
    setFormData((currentData) => ({
      ...currentData,
      rooms:
        currentData.rooms.length === 1
          ? [createEmptyHotelRoom()]
          : currentData.rooms.filter((_, index) => index !== roomIndex),
    }))
  }

  const addPrice = (roomIndex) => {
    setFormData((currentData) => ({
      ...currentData,
      rooms: currentData.rooms.map((room, index) =>
        index === roomIndex
          ? {
              ...room,
              prices: [...room.prices, createEmptyHotelPrice()],
            }
          : room,
      ),
    }))
  }

  const removePrice = (roomIndex, priceIndex) => {
    setFormData((currentData) => ({
      ...currentData,
      rooms: currentData.rooms.map((room, index) =>
        index === roomIndex
          ? {
              ...room,
              prices:
                room.prices.length === 1
                  ? [createEmptyHotelPrice()]
                  : room.prices.filter((_, nestedIndex) => nestedIndex !== priceIndex),
            }
          : room,
      ),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!formData.name.trim()) {
      toast.error('Hotel name is required.')
      return
    }

    try {
      setIsSubmitting(true)
      const payload = buildHotelFormData(formData)

      if (isEditing && id) {
        await updateHotel(id, payload)
        toast.success('Hotel updated successfully.')
      } else {
        await createHotel(payload)
        toast.success('Hotel created successfully.')
      }

      navigate(APP_ROUTES.hotels)
    } catch (error) {
      toast.error(error.message || `Unable to ${isEditing ? 'update' : 'create'} hotel.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <PageLoadingState message="Loading hotel form..." />
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Hotel}
        eyebrow="Catalog"
        title={isEditing ? 'Edit Hotel' : 'Add Hotel'}
        description="Capture supplier profile details, facilities, media links, and room pricing in one place."
        backTo={APP_ROUTES.hotels}
        backLabel="Back to hotels"
        meta={<PageHeaderMeta icon={BedDouble}>{formData.rooms.length} room type entries</PageHeaderMeta>}
      />

      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormSection
          title="Hotel Profile"
          description="Set the core supplier identity, destination coverage, and contact channels."
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="crud-field xl:col-span-2">
              <span>Hotel Name</span>
              <input
                name="name"
                placeholder="Enter hotel name"
                value={formData.name}
                onChange={(event) => updateField('name', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Star Rating</span>
              <input
                min="0"
                name="star_rating"
                placeholder="4.5"
                step="0.1"
                type="number"
                value={formData.star_rating}
                onChange={(event) => updateField('star_rating', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Email</span>
              <input
                name="email"
                placeholder="hotel@example.com"
                type="email"
                value={formData.email}
                onChange={(event) => updateField('email', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Website</span>
              <input
                name="website"
                placeholder="www.hotel-site.com"
                value={formData.website}
                onChange={(event) => updateField('website', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Location</span>
              <input
                name="location"
                placeholder="Beachfront / Airport Road / Downtown"
                value={formData.location}
                onChange={(event) => updateField('location', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>City</span>
              <input
                name="city"
                placeholder="Enter city"
                value={formData.city}
                onChange={(event) => updateField('city', event.target.value)}
              />
            </label>

            <label className="crud-field">
              <span>Country</span>
              <input
                name="country"
                placeholder="Enter country"
                value={formData.country}
                onChange={(event) => updateField('country', event.target.value)}
              />
            </label>
          </div>
        </FormSection>

        <FormSection
          title="Content & Media"
          description="Describe the property, list major facilities, and provide photo links for internal reference."
        >
          <div className="grid gap-4 xl:grid-cols-2">
            <label className="crud-field">
              <span>Description</span>
              <textarea
                name="description"
                placeholder="Describe the hotel experience, strengths, and traveler fit."
                rows={6}
                value={formData.description}
                onChange={(event) => updateField('description', event.target.value)}
              />
            </label>

            <div className="space-y-4">
              <label className="crud-field">
                <span>Facilities</span>
                <textarea
                  name="facilities"
                  placeholder="Pool, Spa, Wifi, Breakfast, Airport shuttle..."
                  rows={4}
                  value={formData.facilities}
                  onChange={(event) => updateField('facilities', event.target.value)}
                />
                <small className="crud-field__hint">Use commas or new lines to separate facilities.</small>
              </label>

              <label className="crud-field">
                <span>Photo Links</span>
                <textarea
                  name="photos"
                  placeholder="https://.../cover.jpg, https://.../lobby.jpg"
                  rows={5}
                  value={formData.photos}
                  onChange={(event) => updateField('photos', event.target.value)}
                />
                <small className="crud-field__hint">Use commas or new lines to separate photo URLs.</small>
              </label>
            </div>
          </div>
        </FormSection>

        <FormSection
          title="Room Inventory"
          description="Define room types, occupancy, available room count, and seasonal nightly pricing."
        >
          <div className="space-y-4">
            {formData.rooms.map((room, roomIndex) => (
              <article
                key={`hotel-room-${roomIndex}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">Room Type {roomIndex + 1}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Configure type, occupancy, amenities, and nightly rates.
                    </p>
                  </div>

                  <Button variant="danger-outline" size="sm" icon={Trash2} onClick={() => removeRoom(roomIndex)}>
                    Remove Room
                  </Button>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  <label className="crud-field">
                    <span>Room Type</span>
                    <input
                      placeholder="Deluxe Suite"
                      value={room.type_name}
                      onChange={(event) => updateRoomField(roomIndex, 'type_name', event.target.value)}
                    />
                  </label>

                  <label className="crud-field">
                    <span>Room Size</span>
                    <input
                      placeholder="420 sq ft"
                      value={room.room_size}
                      onChange={(event) => updateRoomField(roomIndex, 'room_size', event.target.value)}
                    />
                  </label>

                  <label className="crud-field">
                    <span>Max Occupancy</span>
                    <input
                      min="1"
                      type="number"
                      value={room.max_occupancy}
                      onChange={(event) => updateRoomField(roomIndex, 'max_occupancy', event.target.value)}
                    />
                  </label>

                  <label className="crud-field">
                    <span>Total Rooms</span>
                    <input
                      min="1"
                      type="number"
                      value={room.total_rooms}
                      onChange={(event) => updateRoomField(roomIndex, 'total_rooms', event.target.value)}
                    />
                  </label>

                  <label className="crud-field md:col-span-2 xl:col-span-4">
                    <span>Amenities</span>
                    <textarea
                      placeholder="King bed, balcony, minibar, work desk..."
                      rows={3}
                      value={room.amenities}
                      onChange={(event) => updateRoomField(roomIndex, 'amenities', event.target.value)}
                    />
                  </label>
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900">Seasonal Prices</h4>
                      <p className="mt-1 text-xs text-slate-500">Add one or more rate windows for this room type.</p>
                    </div>

                    <Button variant="secondary" size="sm" icon={Plus} onClick={() => addPrice(roomIndex)}>
                      Add Price
                    </Button>
                  </div>

                  <div className="mt-4 space-y-3">
                    {room.prices.map((price, priceIndex) => (
                      <div
                        key={`hotel-room-${roomIndex}-price-${priceIndex}`}
                        className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                      >
                        <label className="crud-field">
                          <span>Season Start</span>
                          <input
                            type="date"
                            value={price.season_start}
                            onChange={(event) =>
                              updateRoomPriceField(roomIndex, priceIndex, 'season_start', event.target.value)
                            }
                          />
                        </label>

                        <label className="crud-field">
                          <span>Season End</span>
                          <input
                            type="date"
                            value={price.season_end}
                            onChange={(event) =>
                              updateRoomPriceField(roomIndex, priceIndex, 'season_end', event.target.value)
                            }
                          />
                        </label>

                        <label className="crud-field">
                          <span>Price Per Night</span>
                          <input
                            min="0"
                            placeholder="150"
                            type="number"
                            value={price.price_per_night}
                            onChange={(event) =>
                              updateRoomPriceField(roomIndex, priceIndex, 'price_per_night', event.target.value)
                            }
                          />
                        </label>

                        <Button
                          variant="danger-outline"
                          className="h-10 self-end"
                          aria-label="Remove price"
                          onClick={() => removePrice(roomIndex, priceIndex)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}

            <Button variant="soft" icon={Plus} onClick={addRoom}>
              Add Room Type
            </Button>
          </div>
        </FormSection>

        <div className="flex flex-wrap justify-end gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Button variant="secondary" onClick={() => navigate(APP_ROUTES.hotels)}>
            Cancel
          </Button>
          <Button type="submit" icon={Save} loading={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Hotel' : 'Create Hotel'}
          </Button>
        </div>
      </form>
    </PageContainer>
  )
}
