import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { assertSuccessfulExecution, createResourceApi, fetchDropdown } from '../../../services/resourceApi'

export const vehiclesApi = createResourceApi({
  endpoint: API_URLS.resources.vehicles,
})

export const fetchVehicleDropdown = () => fetchDropdown(API_URLS.resources.vehicleDropdown)

export const fetchTripDropdown = () => fetchDropdown(API_URLS.resources.tripDropdown)

export const bookVehicleForTrip = async ({ trip_id, vehicle_id }) => {
  const payload = await apiRequest(API_URLS.resources.vehicleBookForTrip, {
    method: 'POST',
    body: JSON.stringify({ trip_id, vehicle_id }),
  })

  assertSuccessfulExecution(payload, 'Unable to book vehicle for trip.')

  const inner = payload?.data
  if (inner && typeof inner === 'object' && inner.status === false) {
    throw new Error(inner.message || payload?.message || 'Unable to book vehicle for trip.')
  }

  return {
    message: inner?.message || payload?.message || 'Vehicle booked for trip successfully.',
    payload,
  }
}
