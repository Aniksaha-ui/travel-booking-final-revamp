import { APP_ROUTES } from '../constants/routes'
import { getSupportedRoute, hasChildren } from '../features/menu/utils/menuHelpers'

/** Fallback titles for routes that are reachable without a menu entry. */
const PAGE_TITLES = {
  [APP_ROUTES.accountBalance]: 'Account Balance Report',
  [APP_ROUTES.accountHistory]: 'Account History Report',
  [APP_ROUTES.avgBookingValueReport]: 'Average Booking Value Report',
  [APP_ROUTES.blogs]: 'Blogs',
  [APP_ROUTES.bookings]: 'Bookings',
  [APP_ROUTES.bookingFrequencyPerUser]: 'Booking Frequency per User',
  [APP_ROUTES.bookingSummary]: 'Booking Summary Report',
  [APP_ROUTES.carBookings]: 'Car Bookings',
  [APP_ROUTES.cars]: 'Cars',
  [APP_ROUTES.dailyBalance]: 'Monthly Daily Balance',
  [APP_ROUTES.customerValueReport]: 'Customer Value Report',
  [APP_ROUTES.financialReport]: 'Financial Report',
  [APP_ROUTES.guides]: 'Guide Information',
  [APP_ROUTES.hotelCheckIn]: 'Hotel Check-In',
  [APP_ROUTES.reports]: 'Reports',
  [APP_ROUTES.overallSales]: 'Overall Sales Report',
  [APP_ROUTES.packagePerformance]: 'Package Performance',
  [APP_ROUTES.packageSummary]: 'Package Summary Report',
  [APP_ROUTES.refundStatusReport]: 'Refund Status Report',
  [APP_ROUTES.userGrowthReport]: 'User Growth Report',
  [APP_ROUTES.routeWiseSales]: 'Route Wise Sales Report',
  [APP_ROUTES.ticketStatusReport]: 'Ticket Status Analysis',
  [APP_ROUTES.topActiveCustomers]: 'Top Active Customers',
  [APP_ROUTES.highCancellationPackages]: 'High Cancellation Packages',
  [APP_ROUTES.hotels]: 'Hotel Information',
  [APP_ROUTES.lowOccupancyReport]: 'Low Occupancy Report',
  [APP_ROUTES.lowPerformingPackages]: 'Low Performing Packages',
  [APP_ROUTES.menuItems]: 'Menu Management',
  [APP_ROUTES.monitoring]: 'Monitoring',
  [APP_ROUTES.monthRunningBalance]: 'Monthly Running Balance',
  [APP_ROUTES.onlinePaymentConfig]: 'Online Payment Configure',
  [APP_ROUTES.packages]: 'Package Management',
  [APP_ROUTES.refunds]: 'Refund Management',
  [APP_ROUTES.transactions]: 'Transactions',
  [APP_ROUTES.tickets]: 'Ticket Management',
  [APP_ROUTES.tripPerformance]: 'Trip Performance',
  [APP_ROUTES.users]: 'User Management',
  [APP_ROUTES.userCompare]: 'Customer Compare',
  [APP_ROUTES.visaApplications]: 'Visa Applications',
  [APP_ROUTES.visaCountries]: 'Visa Countries',
  [APP_ROUTES.visaRequirements]: 'Visa Requirements',
  [APP_ROUTES.visaTypes]: 'Visa Types',
  [APP_ROUTES.guidePackages]: 'Assigned Packages',
  [APP_ROUTES.vehicleTrackingReport]: 'Vehicle Tracking Report',
  [APP_ROUTES.vehicleWiseSeatReport]: 'Vehicle Wise Seat Report',
  [APP_ROUTES.dashboard]: 'Dashboard',
  [APP_ROUTES.routes]: 'Routes',
  [APP_ROUTES.seats]: 'Seat Management',
  [APP_ROUTES.trips]: 'Trip Management',
  [APP_ROUTES.vehicles]: 'Vehicles',
}

const DYNAMIC_TITLES = [
  [/^\/admin\/users\/[^/]+\/profile$/, 'Customer Profile'],
  [/^\/admin\/visa\/applications\/[^/]+$/, 'Visa Application'],
  [/^\/admin\/blog\/(add|update\/[^/]+)$/, 'Blog Editor'],
  [/^\/admin\/hotel\/(add|update\/[^/]+)$/, 'Hotel Form'],
  [/^\/admin\/guide\/(add|update\/[^/]+)$/, 'Guide Form'],
  [/^\/admin\/guide\/reviews$/, 'Guide Reviews'],
  [/^\/admin\/routes\/add$/, 'Add Route'],
  [/^\/admin\/vehicles\/add$/, 'Add Vehicle'],
  [/^\/admin\/vehicles\/bookfortrip\/[^/]+$/, 'Book Vehicle for Trip'],
  [/^\/admin\/seat\/add$/, 'Add Seat'],
  [/^\/admin\/vehicleSeatLayout\/[^/]+$/, 'Vehicle Seat Layout'],
  [/^\/admin\/trips\/(add|update\/[^/]+)$/, 'Trip Form'],
  [/^\/admin\/trips\/users\/[^/]+$/, 'Trip Users'],
  [/^\/admin\/trips\/[^/]+$/, 'Trip Summary'],
  [/^\/admin\/bookinginvoice\/[^/]+$/, 'Booking Invoice'],
  [/^\/admin\/packages\/(add|update\/[^/]+)$/, 'Package Form'],
  [/^\/admin\/packages\/[^/]+$/, 'Package Details'],
  [/^\/guide\/my-packageCosting\//, 'Package Costing'],
  [/^\/guide\/my-feedback\/visa$/, 'Visa Feedback'],
  [/^\/guide\/my-feedback\//, 'Package Feedback'],
]

/** Depth-first list of navigable menu entries with their ancestor ids. */
export function flattenMenu(items = [], ancestors = []) {
  return items.flatMap((item) => {
    const route = getSupportedRoute(item.path)
    const self = route ? [{ id: item.id, title: item.title, icon: item.icon, route, ancestors }] : []
    const children = hasChildren(item) ? flattenMenu(item.children, [...ancestors, item.id]) : []
    return [...self, ...children]
  })
}

/**
 * The menu route that owns `pathname`: an explicit alias first, then the
 * longest menu route that prefixes it (so detail pages highlight their list).
 */
export function resolveActiveRoute(pathname, entries) {
  const aliased = getSupportedRoute(pathname)
  if (aliased) return aliased

  let match = null
  for (const entry of entries) {
    if (pathname === entry.route || pathname.startsWith(`${entry.route}/`)) {
      if (!match || entry.route.length > match.length) match = entry.route
    }
  }
  return match ?? pathname
}

export function resolvePageTitle(pathname, entries) {
  const dynamic = DYNAMIC_TITLES.find(([pattern]) => pattern.test(pathname))
  if (dynamic) return dynamic[1]

  const activeRoute = resolveActiveRoute(pathname, entries)
  return (
    entries.find((entry) => entry.route === activeRoute)?.title ??
    PAGE_TITLES[activeRoute] ??
    PAGE_TITLES[pathname] ??
    null
  )
}
