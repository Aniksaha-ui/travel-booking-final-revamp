import {
  Banknote,
  BarChart3,
  Bus,
  CalendarCheck,
  CircleDollarSign,
  Compass,
  CreditCard,
  Gauge,
  LayoutDashboard,
  Package,
  Route,
  Users,
} from 'lucide-react'
import dayjs from 'dayjs'
import { useState } from 'react'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import FullPageLoader from '../../../components/common/FullPageLoader'
import {
  ChartTooltip,
  DashboardSection,
  EmptyState,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  SectionChip,
} from '../../../components/ui'
import { chartAxisTick, chartCursor, CHART_SERIES } from '../../../components/ui/chartTheme'
import { getAllBookingsInRange } from '../../Bookings/service/bookingsService'
import { buildBookingsMetrics } from '../../Bookings/utils/bookingsUtils'
import { CurrentMonthBookingsDrawer } from '../component/CurrentMonthBookingsDrawer.jsx'
import { DASHBOARD_COPY } from '../constants/dashboard.constants'
import useDashboard from '../hooks/useDashboard'

const metricIcons = [Banknote, CalendarCheck, CreditCard, Compass]
const metricTones = ['blue', 'emerald', 'cyan', 'amber']
const formatBdt = (value) => `BDT ${new Intl.NumberFormat('en-US').format(Number(value) || 0)}`

function ProgressBar({ value, className = 'bg-primary-600' }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <span
        className={`block h-full rounded-full ${className}`}
        style={{ width: `${Math.min(Number(value) || 0, 100)}%` }}
      />
    </div>
  )
}

function SectionEmpty({ isLoading, loadingText, emptyText }) {
  return <EmptyState title={isLoading ? loadingText : emptyText} subtitle={null} icon={BarChart3} className="py-10" />
}

function TripOriginList({ items, isLoading }) {
  if (!items.length) {
    return (
      <SectionEmpty
        isLoading={isLoading}
        loadingText="Loading trip origin data..."
        emptyText="No trip origin data available."
      />
    )
  }

  return (
    <div className="divide-y divide-slate-100">
      {items.map((item) => (
        <article key={item.id} className="px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h4 className="truncate text-sm font-semibold text-slate-900">{item.origin}</h4>
              <p className="mt-0.5 text-xs text-slate-500">Trip coverage region</p>
            </div>
            <strong className="text-lg font-bold tabular-nums text-slate-900">{item.tripCountLabel}</strong>
          </div>
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-500">{item.shareLabel}</span>
              <span className="font-semibold text-slate-900">{item.share}%</span>
            </div>
            <ProgressBar value={item.share} />
          </div>
        </article>
      ))}
    </div>
  )
}

function PaymentMethodList({ items, isLoading }) {
  if (!items.length) {
    return (
      <SectionEmpty
        isLoading={isLoading}
        loadingText="Loading payment methods..."
        emptyText="No payment method data available."
      />
    )
  }

  return (
    <div className="divide-y divide-slate-100">
      {items.map((item) => (
        <article key={item.id} className="flex items-start justify-between gap-4 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold text-slate-900">{item.paymentMethod}</h4>
            <p className="mt-0.5 text-xs text-slate-500">{item.paymentHeldLabel} payments held</p>
          </div>
          <div className="text-right">
            <strong className="text-sm font-semibold tabular-nums text-slate-900">{item.totalAmountLabel}</strong>
            <p className="mt-0.5 text-xs text-slate-500">{item.shareLabel}</p>
          </div>
        </article>
      ))}
    </div>
  )
}

function TripSalesChart({ tripSales }) {
  const items = tripSales.chartItems ?? []
  const total = tripSales.totalAmountLabel ?? 'BDT 0'

  return (
    <div className="grid min-h-[300px] grid-cols-1 items-center gap-5 p-4 sm:p-5 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-1 2xl:grid-cols-[260px_minmax(0,1fr)]">
      <div className="relative mx-auto h-[220px] w-full max-w-[260px] sm:h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={items} dataKey="value" innerRadius={68} outerRadius={100} paddingAngle={2} stroke="none">
              {items.map((entry, index) => (
                <Cell key={entry.id} fill={CHART_SERIES[index % CHART_SERIES.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip formatter={(value) => formatBdt(value)} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="max-w-full truncate text-xs font-medium text-slate-500">{tripSales.monthLabel}</span>
          <strong className="mt-1 max-w-full truncate text-base font-bold text-slate-900 sm:text-lg">{total}</strong>
        </div>
      </div>

      <div className="min-w-0 space-y-2">
        {tripSales.items?.length ? (
          tripSales.items.map((item, index) => (
            <div key={item.id} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
              <span
                className="h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: CHART_SERIES[index % CHART_SERIES.length] }}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{item.tripName}</p>
                <p className="mt-0.5 text-xs text-slate-500">{item.shareLabel}</p>
              </div>
              <strong className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">
                {item.totalTransactionLabel}
              </strong>
            </div>
          ))
        ) : (
          <SectionEmpty emptyText="No trip sales data available." />
        )}
      </div>
    </div>
  )
}

function PackageMarginChart({ packageProfitMargin }) {
  const items = packageProfitMargin.chartItems ?? []

  if (!items.length) {
    return <SectionEmpty emptyText="No package margin data available." />
  }

  return (
    <div className="p-4 sm:p-5">
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={items} layout="vertical" margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
            <XAxis type="number" hide domain={[0, 100]} />
            <YAxis
              type="category"
              dataKey="label"
              width={116}
              axisLine={false}
              tickLine={false}
              tick={chartAxisTick}
              tickFormatter={(value) => (String(value).length > 15 ? `${String(value).slice(0, 14)}…` : value)}
            />
            <Tooltip
              cursor={chartCursor}
              content={<ChartTooltip formatter={(value) => `${Number(value).toFixed(2)}%`} />}
            />
            <Bar dataKey="value" name="Margin" radius={[0, 6, 6, 0]}>
              {items.map((item, index) => (
                <Cell key={item.id} fill={CHART_SERIES[index % CHART_SERIES.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function SummaryGrid({ items }) {
  return (
    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
      {items.map((item) => (
        <article key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{item.label}</p>
          <p className="mt-2 text-xl font-bold tabular-nums text-slate-900">{item.value}</p>
        </article>
      ))}
    </div>
  )
}

function BookingPulse({ isMonthBookingsLoading, onMonthBookingsClick, totals, paymentCaptureRate }) {
  const pulseItems = [
    { label: 'Total bookings', value: totals.totalBookings ?? '0', icon: CalendarCheck },
    { label: 'This month bookings', value: totals.thisMonthTotalBookings ?? '0', icon: Gauge, isInteractive: true },
    { label: 'Total tours', value: totals.totalTours ?? '0', icon: Route },
    { label: 'Vehicles in service', value: totals.totalVehicles ?? '0', icon: Bus },
  ]
  const tileClassName = 'rounded-xl border border-slate-200 bg-slate-50 p-4 text-left'

  return (
    <div className="p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {pulseItems.map((item) =>
          item.isInteractive ? (
            <button
              key={item.label}
              type="button"
              onClick={onMonthBookingsClick}
              disabled={isMonthBookingsLoading}
              className={`${tileClassName} transition hover:border-primary-200 hover:bg-primary-50/50 disabled:cursor-not-allowed disabled:opacity-70`}
            >
              <item.icon size={18} className="mb-3 text-primary-600" />
              <p className="text-xs text-slate-500">{item.label}</p>
              <strong className="mt-1.5 block text-xl font-bold tabular-nums text-slate-900">{item.value}</strong>
              <span className="mt-3 inline-flex text-[11px] font-semibold uppercase tracking-[0.08em] text-primary-600">
                {isMonthBookingsLoading ? 'Loading...' : 'View bookings →'}
              </span>
            </button>
          ) : (
            <div key={item.label} className={tileClassName}>
              <item.icon size={18} className="mb-3 text-primary-600" />
              <p className="text-xs text-slate-500">{item.label}</p>
              <strong className="mt-1.5 block text-xl font-bold tabular-nums text-slate-900">{item.value}</strong>
            </div>
          ),
        )}
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 p-4">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-600">Payment capture rate</span>
          <strong className="text-slate-900">{paymentCaptureRate}%</strong>
        </div>
        <ProgressBar value={paymentCaptureRate} className="bg-emerald-500" />
        <p className="mt-3 text-xs text-slate-500">
          {totals.totalPayments ?? '0'} captured payments from {totals.totalTransactions ?? '0'} transactions.
        </p>
      </div>
    </div>
  )
}

function HeadlineStat({ label, value, className = '' }) {
  return (
    <div className={`min-w-0 rounded-xl border border-primary-100 bg-white/90 px-4 py-3 shadow-sm ${className}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <strong className="mt-1 block truncate text-sm font-bold tabular-nums text-slate-900">{value}</strong>
    </div>
  )
}

export default function Dashboard() {
  const { data, isLoading } = useDashboard()
  const [isMonthBookingsDrawerOpen, setIsMonthBookingsDrawerOpen] = useState(false)
  const [monthBookingsState, setMonthBookingsState] = useState({
    error: null,
    isLoading: false,
    rows: [],
  })
  const currentMonthRange = {
    fromDate: dayjs().startOf('month').format('YYYY-MM-DD'),
    label: dayjs().format('MMMM YYYY'),
    toDate: dayjs().endOf('month').format('YYYY-MM-DD'),
  }
  const monthBookingsSummary = buildBookingsMetrics(monthBookingsState.rows)

  if (isLoading && !data) {
    return (
      <FullPageLoader message="Loading dashboard..." subtext="Fetching booking, payment, trip, and package data." />
    )
  }

  const copy = data?.copy ?? DASHBOARD_COPY
  const metrics = data?.metrics ?? []
  const summaryStats = data?.summaryStats ?? []
  const tripOrigins = data?.tripOrigins ?? []
  const paymentMethods = data?.paymentMethods ?? []
  const packageProfitMargin = data?.packageProfitMargin ?? { items: [], chartItems: [] }
  const tripSales = data?.tripSales ?? { items: [], chartItems: [], monthLabel: 'Current month' }
  const totals = data?.totals ?? {}
  const paymentCaptureRate = data?.paymentCaptureRate ?? 0

  const loadCurrentMonthBookings = async () => {
    setMonthBookingsState((currentValue) => ({
      ...currentValue,
      error: null,
      isLoading: true,
    }))

    try {
      const response = await getAllBookingsInRange({
        fromDate: currentMonthRange.fromDate,
        toDate: currentMonthRange.toDate,
      })

      setMonthBookingsState({
        error: null,
        isLoading: false,
        rows: response.rows,
      })
    } catch (error) {
      setMonthBookingsState({
        error: error.message || 'Unable to load current month bookings.',
        isLoading: false,
        rows: [],
      })
    }
  }

  const handleOpenMonthBookingsDrawer = () => {
    setIsMonthBookingsDrawerOpen(true)
    void loadCurrentMonthBookings()
  }

  return (
    <PageContainer>
      <PageHeader icon={LayoutDashboard} eyebrow="Overview" title={copy.pageTitle} description={copy.pageSubtitle}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:max-w-3xl">
          <HeadlineStat label="Monthly payments" value={totals.monthlyPayments ?? 'BDT 0'} />
          <HeadlineStat label="Capture rate" value={`${paymentCaptureRate}%`} />
          <HeadlineStat
            label="Trip sales"
            value={totals.currentMonthTripSales ?? 'BDT 0'}
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </PageHeader>

      <MetricGrid>
        {metrics.map((metric, index) => (
          <MetricCard
            key={metric.id}
            title={metric.label}
            value={metric.value}
            hint={metric.change}
            icon={metricIcons[index] ?? BarChart3}
            tone={metricTones[index] ?? 'blue'}
          />
        ))}
      </MetricGrid>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <DashboardSection title="Current month trip sales" icon={<CircleDollarSign className="text-emerald-600" />}>
          <TripSalesChart tripSales={tripSales} />
        </DashboardSection>

        <DashboardSection title="Trip origin performance" icon={<Route className="text-primary-600" />}>
          <TripOriginList items={tripOrigins} isLoading={isLoading} />
        </DashboardSection>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <DashboardSection
          title="Package profit margin"
          icon={<Package className="text-amber-600" />}
          action={<SectionChip>{totals.packageAverageMargin ?? '0%'} avg</SectionChip>}
        >
          <PackageMarginChart packageProfitMargin={packageProfitMargin} />
        </DashboardSection>

        <DashboardSection title="Payment method analysis" icon={<CreditCard className="text-cyan-600" />}>
          <PaymentMethodList items={paymentMethods} isLoading={isLoading} />
        </DashboardSection>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_0.7fr]">
        <DashboardSection title="Operational inventory" icon={<Users className="text-primary-600" />}>
          <SummaryGrid items={summaryStats} />
        </DashboardSection>

        <DashboardSection title="Booking pulse" icon={<BarChart3 className="text-emerald-600" />}>
          <BookingPulse
            isMonthBookingsLoading={monthBookingsState.isLoading}
            onMonthBookingsClick={handleOpenMonthBookingsDrawer}
            totals={totals}
            paymentCaptureRate={paymentCaptureRate}
          />
        </DashboardSection>
      </section>

      {isMonthBookingsDrawerOpen ? (
        <CurrentMonthBookingsDrawer
          error={monthBookingsState.error}
          isLoading={monthBookingsState.isLoading}
          monthLabel={currentMonthRange.label}
          onClose={() => setIsMonthBookingsDrawerOpen(false)}
          onRefresh={() => void loadCurrentMonthBookings()}
          rows={monthBookingsState.rows}
          summary={monthBookingsSummary}
        />
      ) : null}
    </PageContainer>
  )
}
