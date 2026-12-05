import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { assertSuccessfulExecution, buildQueryPath, unwrapCollection } from '../../../services/resourceApi'

export const fetchHotelCheckIns = async ({ page = 1, search = '' } = {}) => {
  const payload = await apiRequest(buildQueryPath(API_URLS.hotels.checkInList, { page, search }))
  return unwrapCollection(payload, 'Unable to load hotel check-ins.')
}

export const updateHotelCheckInStatus = async ({ hotelBookingId, status }) => {
  const payload = await apiRequest(API_URLS.hotels.checkInUpdate, {
    method: 'POST',
    body: JSON.stringify({
      hotel_booking_id: hotelBookingId,
      status,
    }),
  })

  return assertSuccessfulExecution(payload, 'Unable to update hotel check-in status.')
}
