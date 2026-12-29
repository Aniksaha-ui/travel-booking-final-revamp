import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { unwrapResponseData } from '../../../services/resourceApi'

/** `before` is the id of the last loaded notification, to get older ones. */
export const getNotifications = async (before) =>
  unwrapResponseData(await apiRequest(`${API_URLS.notifications.list}${before ? `?before=${before}` : ''}`))

/** `target` is `{ id }` for one notification, or `{ up_to }` for that id and everything older. */
export const markNotificationsRead = async (target) =>
  unwrapResponseData(await apiRequest(API_URLS.notifications.read, { method: 'POST', body: JSON.stringify(target) }))
