import { BarChart3, DollarSign, Package, RefreshCcw, TrendingDown, TrendingUp } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useToast } from '../../../components/common/Toaster'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import {
  Alert,
  ChartTooltip,
  DashboardSection,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
} from '../../../components/ui'
import { CHART_COLORS, chartAxisProps, chartCursor, chartGridProps } from '../../../components/ui/chartTheme'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { formatPackageCurrency, getPackagePerformanceReport } from '../service/packagePerformanceService'

const DEFAULT_PAGINATION = {
  currentPage: 1,
  from: 0,
  lastPage: 1,
  to: 0,
  total: 0,
}

const packagePerformanceColumns = [
  {
    id: 'serial',
    header: '#SL',
    width: '68px',
    render: (row) => <span className="font-mono text-xs text-slate-500">{row.serial}</span>,
  },
  {
    id: 'packageName',
    header: 'Package Name',
    render: (row) => <span className="font-semibold text-slate-900">{row.packageName}</span>,
  },
  {
    id: 'totalBookings',
    header: 'Total Bookings',
    render: (row) => <span className="font-medium tabular-nums text-slate-800">{row.totalBookings}</span>,
  },
  {
    id: 'totalIncome',
    header: 'Total Income',
    render: (row) => <span className="font-medium tabular-nums text-slate-900">{row.totalIncomeLabel}</span>,
  },
  {
    id: 'totalExpense',
    header: 'Total Cost',
    render: (row) => <span className="tabular-nums text-amber-700">{row.totalExpenseLabel}</span>,
  },
  {
    id: 'netProfit',
    header: 'Profit',
    render: (row) => (
      <span
        className={`font-semibold tabular-nums ${row.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}
      >
        {row.netProfitLabel}
      </span>
    ),
  },
]

export default function PackagePerformancePage() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const debouncedSearch = useDebouncedValue(search)

  useEffect(() => {
    let active = true

    const loadReport = async () => {
      try {
        const result = await getPackagePerformanceReport({ page, search: debouncedSearch })
        if (!active) return
        setRows(result.rows)
        setPagination(result.pagination)
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load package performance report.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadReport()

    return () => {
      active = false
    }
  }, [debouncedSearch, page, refreshKey, toast])

  const loadReport = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const summary = useMemo(() => {
    const totalBookings = rows.reduce((sum, row) => sum + row.totalBookings, 0)
    const totalIncome = rows.reduce((sum, row) => sum + row.totalIncome, 0)
    const totalExpense = rows.reduce((sum, row) => sum + row.totalExpense, 0)
    const netProfit = rows.reduce((sum, row) => sum + row.netProfit, 0)
    const chartData = [...rows].sort((a, b) => b.totalIncome - a.totalIncome).slice(0, 8)

    return {
      chartData,
      netProfit,
      netProfitLabel: formatPackageCurrency(netProfit),
      totalBookings,
      totalExpenseLabel: formatPackageCurrency(totalExpense),
      totalIncomeLabel: formatPackageCurrency(totalIncome),
    }
  }, [rows])

  return (
    <PageContainer>
      <PageHeader
        icon={Package}
        eyebrow="Package report"
        title="Package Performance"
        description="Compare bookings, revenue, expenses, and net profit margins across travel packages."
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={DollarSign}>{summary.totalIncomeLabel} income</PageHeaderMeta>}
      />

      <MetricGrid columns={4}>
        <MetricCard
          title="Total Bookings"
          value={summary.totalBookings}
          icon={Package}
          tone="blue"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Income"
          value={summary.totalIncomeLabel}
          icon={TrendingUp}
          tone="emerald"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Cost"
          value={summary.totalExpenseLabel}
          icon={TrendingDown}
          tone="amber"
          isLoading={isLoading}
        />
        <MetricCard
          title="Net Profit"
          value={summary.netProfitLabel}
          icon={BarChart3}
          tone={summary.netProfit >= 0 ? 'emerald' : 'rose'}
          isLoading={isLoading}
        />
      </MetricGrid>

      {summary.chartData.length > 0 ? (
        <DashboardSection
          title="Package Revenue vs Cost"
          description="Top packages on this page ordered by income"
          icon={<BarChart3 className="text-primary-600" />}
          bodyClassName="px-4 pb-5 pt-2 sm:px-5"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid {...chartGridProps} />
                <XAxis dataKey="shortName" {...chartAxisProps} />
                <YAxis {...chartAxisProps} />
                <Tooltip
                  cursor={chartCursor}
                  content={
                    <ChartTooltip
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.packageName ?? ''}
                      formatter={(val) => formatPackageCurrency(val)}
                    />
                  }
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="totalIncome" name="Income" fill={CHART_COLORS.primary} radius={[6, 6, 0, 0]} />
                <Bar dataKey="totalExpense" name="Cost" fill={CHART_COLORS.amber} radius={[6, 6, 0, 0]} />
                <Bar dataKey="netProfit" name="Profit" fill={CHART_COLORS.emerald} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DashboardSection>
      ) : null}

      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={loadReport}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={packagePerformanceColumns}
        data={rows}
        emptyMessage="No package performance records found."
        isLoading={isLoading}
        onPageChange={setPage}
        onSearchChange={(value) => {
          setPage(1)
          setSearch(value)
        }}
        pagination={pagination}
        resultLabel={
          pagination.total
            ? `Showing ${pagination.from}-${pagination.to} of ${pagination.total} packages`
            : `Showing ${rows.length} packages`
        }
        search={search}
        searchPlaceholder="Search by package name"
      />
    </PageContainer>
  )
}
