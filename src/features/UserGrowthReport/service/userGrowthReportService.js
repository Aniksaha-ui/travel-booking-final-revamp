import dayjs from 'dayjs'
import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { unwrapResponseData } from '../../../services/resourceApi'

export const getUserGrowthReport = async () => {
  const payload = await apiRequest(API_URLS.reports.userGrowthReport)
  const rawRows = unwrapResponseData(payload, 'Unable to load user growth report.')
  const list = Array.isArray(rawRows) ? rawRows : (rawRows?.data ?? [])

  return list.map((item = {}, index) => {
    const newUsers = Number(item.new_users) || 0
    const prevUsers = index > 0 ? Number(list[index - 1]?.new_users) || 0 : 0
    const growth = index > 0 ? newUsers - prevUsers : 0
    const parsedMonth = dayjs(item.month)

    return {
      growth,
      id: `${item.month ?? index}-${index}`,
      month: item.month ?? '',
      monthLabel: parsedMonth.isValid() ? parsedMonth.format('MMM YYYY') : String(item.month ?? '—'),
      newUsers,
    }
  })
}
