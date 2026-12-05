import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { buildQueryPath, unwrapCollection } from '../../../services/resourceApi'

export const getPackageSummaryReport = async ({ page = 1, search = '' } = {}) => {
  const payload = await apiRequest(buildQueryPath(API_URLS.reports.packageSummary, { page, search }))
  const collection = unwrapCollection(payload, 'Unable to load package summary report.')

  const rows = collection.rows.map((item = {}, index) => {
    const totalAdult = Number(item.total_adult) || 0
    const totalChild = Number(item.total_child) || 0
    const totalPeople = totalAdult + totalChild
    const adultPercent = totalPeople ? Math.round((totalAdult / totalPeople) * 100) : 0
    const childPercent = totalPeople ? 100 - adultPercent : 0

    return {
      adultPercent,
      childPercent,
      id: item.package_id ?? `pkg-summary-${index + 1}`,
      numberOfBookings: Number(item.number_of_bookings) || 0,
      packageId: item.package_id ?? index + 1,
      packageName: item.package_name || `Package ${index + 1}`,
      totalAdult,
      totalChild,
      totalPeople,
    }
  })

  return {
    pagination: collection.pagination,
    rows,
  }
}
