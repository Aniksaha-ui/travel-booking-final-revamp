import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { unwrapResponseData } from '../../../services/resourceApi'

export const getRefundStatusReport = async () => {
  const payload = await apiRequest(API_URLS.reports.refundStatusReport)
  const rawRows = unwrapResponseData(payload, 'Unable to load refund status report.')
  const list = Array.isArray(rawRows) ? rawRows : (rawRows?.data ?? [])

  return list.map((item = {}, index) => {
    const status = String(item.status ?? 'unknown').trim()
    const totalRefunds = Number(item.total_refunds) || 0
    const totalAmount = Number(item.total_amount) || 0

    return {
      id: `${status}-${index}`,
      status,
      totalAmount,
      totalAmountLabel: totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      totalRefunds,
    }
  })
}
