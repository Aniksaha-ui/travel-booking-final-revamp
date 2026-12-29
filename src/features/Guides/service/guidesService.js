import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import {
  assertSuccessfulExecution,
  buildQueryPath,
  createResourceApi,
  fetchDropdown,
  unwrapCollection,
  unwrapResponseData,
} from '../../../services/resourceApi'

export const guideReviewsApi = createResourceApi({ endpoint: API_URLS.guides.reviews })

export const fetchGuideAssignments = () => fetchDropdown(API_URLS.guides.assignments)

export const fetchGuides = async ({ page = 1, search = '' } = {}) => {
  const payload = await apiRequest(buildQueryPath(API_URLS.guides.list, { page, search }))
  return unwrapCollection(payload, 'Unable to load guides.')
}

export const fetchGuideById = async (guideId) => {
  const payload = await apiRequest(API_URLS.guides.byId(guideId))
  return unwrapResponseData(payload, 'Unable to load guide details.') ?? {}
}

export const buildGuideFormData = (values = {}) => {
  const formData = new FormData()
  const fields = ['id', 'user_id', 'bio', 'phone', 'name', 'email', 'password']

  fields.forEach((key) => {
    const value = values[key]
    if (value !== undefined && value !== null) {
      formData.append(key, String(value))
    } else {
      formData.append(key, '')
    }
  })

  return formData
}

export const createGuide = async (values) => {
  const payload = await apiRequest(API_URLS.guides.list, {
    method: 'POST',
    body: buildGuideFormData(values),
  })

  return assertSuccessfulExecution(payload, 'Unable to create guide.')
}

export const updateGuide = async (values) => {
  const payload = await apiRequest(API_URLS.guides.update, {
    method: 'POST',
    body: buildGuideFormData(values),
  })

  return assertSuccessfulExecution(payload, 'Unable to update guide.')
}
