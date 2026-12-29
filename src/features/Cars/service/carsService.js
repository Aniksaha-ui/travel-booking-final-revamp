import { API_URLS } from '../../../constants/apiUrls'
import { createResourceApi } from '../../../services/resourceApi'

export const carsApi = createResourceApi({ endpoint: API_URLS.cars.list })

export const carBookingsApi = createResourceApi({
  endpoint: API_URLS.cars.bookings,
  updateEndpoint: () => API_URLS.cars.bookingStatus,
})
