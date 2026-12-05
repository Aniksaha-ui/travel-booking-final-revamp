import { lazy } from 'react'
import { APP_ROUTES } from '../constants/routes'

/*
 * Declarative route table for the authenticated area. Each page is code-split;
 * `props` is forwarded to the page (e.g. add/update form modes) and `loading`
 * is the Suspense message. Redirects keep legacy URLs working.
 */

const page = (loader) => lazy(loader)

const pages = {
  AccountBalance: page(() => import('../features/AccountBalance/page/AccountBalancePage')),
  AccountHistory: page(() => import('../features/AccountHistory/page/AccountHistoryPage')),
  AvgBookingValueReport: page(() => import('../features/AvgBookingValueReport/page/AvgBookingValueReportPage')),
  BlogForm: page(() => import('../features/Blogs/page/BlogFormPage')),
  Blogs: page(() => import('../features/Blogs/page/BlogsPage')),
  BookingFrequencyPerUser: page(() => import('../features/BookingFrequencyPerUser/page/BookingFrequencyPerUserPage')),
  Bookings: page(() => import('../features/Bookings/page/BookingsPage')),
  BookingSummary: page(() => import('../features/BookingSummary/page/BookingSummaryPage')),
  CustomerValueReport: page(() => import('../features/CustomerValueReport/page/CustomerValueReportPage')),
  DailyBalance: page(() => import('../features/DailyBalance/page/DailyBalancePage')),
  Dashboard: page(() => import('../features/Dashboard/page/DashboardPage')),
  FinancialReport: page(() => import('../features/FinancialReport/page/FinancialReportPage')),
  GuidePackageCosting: page(() => import('../features/GuidePackages/page/GuidePackageCostingPage')),
  GuidePackageCostingForm: page(() => import('../features/GuidePackages/page/GuidePackageCostingFormPage')),
  GuidePackageFeedback: page(() => import('../features/GuidePackages/page/GuidePackageFeedbackPage')),
  GuidePackages: page(() => import('../features/GuidePackages/page/GuidePackagesPage')),
  HighCancellationPackages: page(
    () => import('../features/HighCancellationPackages/page/HighCancellationPackagesPage'),
  ),
  HotelForm: page(() => import('../features/Hotels/page/HotelFormPage')),
  Hotels: page(() => import('../features/Hotels/page/HotelsPage')),
  LowOccupancyReport: page(() => import('../features/LowOccupancyReport/page/LowOccupancyReportPage')),
  LowPerformingPackages: page(() => import('../features/LowPerformingPackages/page/LowPerformingPackagesPage')),
  MenuItemForm: page(() => import('../features/MenuItems/page/MenuItemFormPage')),
  MenuItems: page(() => import('../features/MenuItems/page/MenuItemsPage')),
  Monitoring: page(() => import('../features/Monitoring/page/MonitoringPage')),
  MonthRunningBalance: page(() => import('../features/MonthRunningBalance/page/MonthRunningBalancePage')),
  OnlinePaymentConfig: page(() => import('../features/OnlinePaymentConfig/page/OnlinePaymentConfigPage')),
  OnlinePaymentConfigForm: page(() => import('../features/OnlinePaymentConfig/page/OnlinePaymentConfigFormPage')),
  OverallSalesReport: page(() => import('../features/OverallSalesReport/page/OverallSalesReportPage')),
  Packages: page(() => import('../features/Packages/page/PackagesPage')),
  Refunds: page(() => import('../features/Refunds/page/RefundsPage')),
  Reports: page(() => import('../features/Reports/page/ReportsPage')),
  Routes: page(() => import('../features/Routes/page/RoutePage')),
  RouteWiseSalesReport: page(() => import('../features/RouteWiseSalesReport/page/RouteWiseSalesReportPage')),
  SeatManagement: page(() => import('../features/Seats/page/SeatManagementPage')),
  Tickets: page(() => import('../features/Tickets/page/TicketsPage')),
  TicketStatusReport: page(() => import('../features/TicketStatusReport/page/TicketStatusReportPage')),
  TopActiveCustomers: page(() => import('../features/TopActiveCustomers/page/TopActiveCustomersPage')),
  Transactions: page(() => import('../features/Transactions/page/TransactionsPage')),
  TripPerformance: page(() => import('../features/TripPerformance/page/TripPerformancePage')),
  Trips: page(() => import('../features/Trips/page/TripsPage')),
  UserCompare: page(() => import('../features/Users/page/UserComparePage')),
  UserProfile: page(() => import('../features/Users/page/UserProfilePage')),
  Users: page(() => import('../features/Users/page/UsersPage')),
  VehicleTrackingReport: page(() => import('../features/VehicleTrackingReport/page/VehicleTrackingReportPage')),
  Vehicles: page(() => import('../features/Vehicles/page/VehiclesPage')),
  VehicleWiseSeatReport: page(() => import('../features/VehicleWiseSeatReport/page/VehicleWiseSeatReportPage')),
  VisaApplicationDetails: page(() => import('../features/VisaApplications/page/VisaApplicationDetailsPage')),
  VisaApplications: page(() => import('../features/VisaApplications/page/VisaApplicationsPage')),
  VisaCountries: page(() => import('../features/VisaCountries/page/VisaCountriesPage')),
  VisaCountryForm: page(() => import('../features/VisaCountries/page/VisaCountryFormPage')),
  VisaRequirementForm: page(() => import('../features/VisaRequirements/page/VisaRequirementFormPage')),
  VisaRequirements: page(() => import('../features/VisaRequirements/page/VisaRequirementsPage')),
  VisaTypeForm: page(() => import('../features/VisaTypes/page/VisaTypeFormPage')),
  VisaTypes: page(() => import('../features/VisaTypes/page/VisaTypesPage')),
}

export const LoginPage = page(() => import('../features/auth/page/LoginPage'))

/** @type {Array<{ path: string, component?: import('react').ComponentType, props?: object, loading?: string, redirectTo?: string }>} */
export const PROTECTED_ROUTES = [
  // Overview
  { path: APP_ROUTES.dashboard, component: pages.Dashboard, loading: 'Loading dashboard...' },

  // Operations
  { path: APP_ROUTES.bookings, component: pages.Bookings, loading: 'Loading bookings...' },
  { path: '/admin/booking-summary', redirectTo: APP_ROUTES.bookingSummary },
  { path: APP_ROUTES.tickets, component: pages.Tickets, loading: 'Loading tickets...' },
  { path: APP_ROUTES.refunds, component: pages.Refunds, loading: 'Loading refunds...' },
  { path: APP_ROUTES.transactions, component: pages.Transactions, loading: 'Loading transactions...' },
  { path: '/admin/transaction', redirectTo: APP_ROUTES.transactions },
  { path: APP_ROUTES.routes, component: pages.Routes, loading: 'Loading routes...' },
  { path: APP_ROUTES.vehicles, component: pages.Vehicles, loading: 'Loading vehicles...' },
  { path: APP_ROUTES.seats, component: pages.SeatManagement, loading: 'Loading seats...' },
  { path: APP_ROUTES.trips, component: pages.Trips, loading: 'Loading trips...' },

  // Catalog
  { path: APP_ROUTES.packages, component: pages.Packages, loading: 'Loading packages...' },
  { path: APP_ROUTES.hotels, component: pages.Hotels, loading: 'Loading hotels...' },
  { path: '/admin/hotel/add', component: pages.HotelForm, props: { action: 'add' }, loading: 'Loading hotel form...' },
  {
    path: '/admin/hotel/update/:id',
    component: pages.HotelForm,
    props: { action: 'update' },
    loading: 'Loading hotel form...',
  },
  { path: APP_ROUTES.blogs, component: pages.Blogs, loading: 'Loading blogs...' },
  { path: '/admin/blog/add', component: pages.BlogForm, props: { action: 'add' }, loading: 'Loading blog builder...' },
  {
    path: '/admin/blog/update/:id',
    component: pages.BlogForm,
    props: { action: 'update' },
    loading: 'Loading blog builder...',
  },
  { path: '/admin/blogs', redirectTo: APP_ROUTES.blogs },

  // Customers
  { path: APP_ROUTES.users, component: pages.Users, loading: 'Loading users...' },
  { path: APP_ROUTES.userCompare, component: pages.UserCompare, loading: 'Loading customer comparison...' },
  { path: APP_ROUTES.userProfile(), component: pages.UserProfile, loading: 'Loading customer profile...' },

  // Visa
  { path: APP_ROUTES.visaApplications, component: pages.VisaApplications, loading: 'Loading visa applications...' },
  {
    path: '/admin/visa/applications/:id',
    component: pages.VisaApplicationDetails,
    loading: 'Loading visa application details...',
  },
  { path: APP_ROUTES.visaCountries, component: pages.VisaCountries, loading: 'Loading visa countries...' },
  {
    path: '/admin/visa/countries/add',
    component: pages.VisaCountryForm,
    props: { action: 'add' },
    loading: 'Loading visa country form...',
  },
  {
    path: '/admin/visa/countries/update/:id',
    component: pages.VisaCountryForm,
    props: { action: 'update' },
    loading: 'Loading visa country form...',
  },
  { path: APP_ROUTES.visaTypes, component: pages.VisaTypes, loading: 'Loading visa types...' },
  {
    path: '/admin/visa/types/add',
    component: pages.VisaTypeForm,
    props: { action: 'add' },
    loading: 'Loading visa type form...',
  },
  {
    path: '/admin/visa/types/update/:id',
    component: pages.VisaTypeForm,
    props: { action: 'update' },
    loading: 'Loading visa type form...',
  },
  { path: APP_ROUTES.visaRequirements, component: pages.VisaRequirements, loading: 'Loading visa requirements...' },
  {
    path: '/admin/visa/requirements/add',
    component: pages.VisaRequirementForm,
    props: { action: 'add' },
    loading: 'Loading visa requirement form...',
  },
  {
    path: '/admin/visa/requirements/update/:id',
    component: pages.VisaRequirementForm,
    props: { action: 'update' },
    loading: 'Loading visa requirement form...',
  },

  // Guide
  { path: APP_ROUTES.guidePackages, component: pages.GuidePackages, loading: 'Loading assigned packages...' },
  { path: '/guide/my-packageCosting/:id', component: pages.GuidePackageCosting, loading: 'Loading package costing...' },
  {
    path: '/guide/my-packageCosting/addCosting/:packageId',
    component: pages.GuidePackageCostingForm,
    props: { action: 'add' },
    loading: 'Loading cost form...',
  },
  {
    path: '/guide/my-packageCosting/addCosting/:packageId/:costId',
    component: pages.GuidePackageCostingForm,
    props: { action: 'update' },
    loading: 'Loading cost form...',
  },
  { path: '/guide/my-feedback/:id', component: pages.GuidePackageFeedback, loading: 'Loading package feedback...' },

  // Accounts & reports
  { path: APP_ROUTES.reports, component: pages.Reports, loading: 'Loading reports...' },
  { path: APP_ROUTES.accountBalance, component: pages.AccountBalance, loading: 'Loading account balance...' },
  { path: APP_ROUTES.accountHistory, component: pages.AccountHistory, loading: 'Loading account history...' },
  { path: APP_ROUTES.dailyBalance, component: pages.DailyBalance, loading: 'Loading daily balance...' },
  {
    path: APP_ROUTES.monthRunningBalance,
    component: pages.MonthRunningBalance,
    loading: 'Loading monthly running balance...',
  },
  { path: APP_ROUTES.financialReport, component: pages.FinancialReport, loading: 'Loading financial report...' },
  { path: APP_ROUTES.overallSales, component: pages.OverallSalesReport, loading: 'Loading overall sales...' },
  { path: APP_ROUTES.routeWiseSales, component: pages.RouteWiseSalesReport, loading: 'Loading route wise sales...' },
  {
    path: APP_ROUTES.ticketStatusReport,
    component: pages.TicketStatusReport,
    loading: 'Loading ticket status report...',
  },
  { path: APP_ROUTES.bookingSummary, component: pages.BookingSummary, loading: 'Loading booking summary...' },
  {
    path: APP_ROUTES.bookingFrequencyPerUser,
    component: pages.BookingFrequencyPerUser,
    loading: 'Loading booking frequency report...',
  },
  {
    path: APP_ROUTES.avgBookingValueReport,
    component: pages.AvgBookingValueReport,
    loading: 'Loading average booking value report...',
  },
  {
    path: APP_ROUTES.customerValueReport,
    component: pages.CustomerValueReport,
    loading: 'Loading customer value report...',
  },
  {
    path: APP_ROUTES.topActiveCustomers,
    component: pages.TopActiveCustomers,
    loading: 'Loading top active customers...',
  },
  { path: APP_ROUTES.tripPerformance, component: pages.TripPerformance, loading: 'Loading trip performance...' },
  {
    path: APP_ROUTES.highCancellationPackages,
    component: pages.HighCancellationPackages,
    loading: 'Loading high cancellation packages...',
  },
  {
    path: APP_ROUTES.lowOccupancyReport,
    component: pages.LowOccupancyReport,
    loading: 'Loading low occupancy report...',
  },
  {
    path: APP_ROUTES.lowPerformingPackages,
    component: pages.LowPerformingPackages,
    loading: 'Loading low-performing packages...',
  },
  {
    path: APP_ROUTES.vehicleTrackingReport,
    component: pages.VehicleTrackingReport,
    loading: 'Loading vehicle tracking report...',
  },
  {
    path: APP_ROUTES.vehicleWiseSeatReport,
    component: pages.VehicleWiseSeatReport,
    loading: 'Loading vehicle wise seat report...',
  },

  // Settings
  { path: APP_ROUTES.menuItems, component: pages.MenuItems, loading: 'Loading menu items...' },
  {
    path: '/admin/menu-items/add',
    component: pages.MenuItemForm,
    props: { action: 'add' },
    loading: 'Loading menu item form...',
  },
  {
    path: '/admin/menu-items/update/:id',
    component: pages.MenuItemForm,
    props: { action: 'update' },
    loading: 'Loading menu item form...',
  },
  {
    path: APP_ROUTES.onlinePaymentConfig,
    component: pages.OnlinePaymentConfig,
    loading: 'Loading online payment configuration...',
  },
  {
    path: '/admin/online-payment-configure/add',
    component: pages.OnlinePaymentConfigForm,
    props: { action: 'add' },
    loading: 'Loading online payment configuration form...',
  },
  {
    path: '/admin/online-payment-configure/update/:id',
    component: pages.OnlinePaymentConfigForm,
    props: { action: 'update' },
    loading: 'Loading online payment configuration form...',
  },
  { path: '/admin/online-configure', redirectTo: APP_ROUTES.onlinePaymentConfig },
  { path: APP_ROUTES.monitoring, component: pages.Monitoring, loading: 'Loading monitoring...' },
]
