import { API_URLS } from '../../../constants/apiUrls'
import { apiRequest } from '../../../services/apiClient'
import { buildQueryPath, unwrapCollection } from '../../../services/resourceApi'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
})

const toNumber = (value) => {
  const parsed = Number(value)
  return Number.isNaN(parsed) ? 0 : parsed
}

export const formatPackageCurrency = (value) => `BDT ${currencyFormatter.format(toNumber(value))}`

export const getPackagePerformanceReport = async ({ page = 1, search = '' } = {}) => {
  const payload = await apiRequest(buildQueryPath(API_URLS.reports.packagePerformance, { page, search }))
  const collection = unwrapCollection(payload, 'Unable to load package performance report.')
  const serialSeed = collection.pagination.from || 1

  const rows = collection.rows.map((item = {}, index) => {
    const totalBookings = toNumber(item.total_bookings)
    const totalIncome = toNumber(item.total_income)
    const totalExpense = toNumber(item.total_expense)
    const netProfit = toNumber(item.net_profit ?? totalIncome - totalExpense)
    const packageName = String(item.package_name ?? '').trim() || `Package ${index + 1}`

    return {
      id: item.package_id ?? item.id ?? `pkg-perf-${index + 1}`,
      netProfit,
      netProfitLabel: formatPackageCurrency(netProfit),
      packageName,
      serial: serialSeed + index,
      shortName: packageName.length > 18 ? `${packageName.slice(0, 17)}...` : packageName,
      totalBookings,
      totalExpense,
      totalExpenseLabel: formatPackageCurrency(totalExpense),
      totalIncome,
      totalIncomeLabel: formatPackageCurrency(totalIncome),
    }
  })

  return {
    pagination: collection.pagination,
    rows,
  }
}
