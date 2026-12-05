import { Award, Calendar, Printer, RefreshCcw, TrendingDown, TrendingUp, UsersRound } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useToast } from '../../../components/common/Toaster'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import {
  Alert,
  Badge,
  ChartTooltip,
  DashboardSection,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
} from '../../../components/ui'
import { CHART_COLORS, chartAxisProps, chartGridProps, chartLineCursor } from '../../../components/ui/chartTheme'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { getUserGrowthReport } from '../service/userGrowthReportService'

const columns = [
  {
    id: 'monthLabel',
    header: 'Month',
    render: (row) => <span className="font-semibold text-slate-900">{row.monthLabel}</span>,
  },
  {
    id: 'newUsers',
    header: 'New Users',
    render: (row) => <Badge tone="blue">{row.newUsers.toLocaleString('en-US')}</Badge>,
  },
  {
    id: 'growth',
    header: 'Trend (vs Prev. Month)',
    render: (row) =>
      row.growth >= 0 ? (
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
          <TrendingUp className="h-4 w-4" />+{row.growth.toLocaleString('en-US')}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 font-semibold text-rose-600">
          <TrendingDown className="h-4 w-4" />-{Math.abs(row.growth).toLocaleString('en-US')}
        </span>
      ),
  },
]

export default function UserGrowthReportPage() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    const fetchReport = async () => {
      try {
        const data = await getUserGrowthReport()
        if (!active) return
        setRows(data)
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load user growth report.'
        setError(message)
        toast.error(message)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchReport()

    return () => {
      active = false
    }
  }, [refreshKey, toast])

  const loadReport = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const summary = useMemo(() => {
    const totalUsers = rows.reduce((sum, row) => sum + row.newUsers, 0)
    const latest = rows[rows.length - 1] ?? null
    const peak = rows.reduce((best, row) => (!best || row.newUsers > best.newUsers ? row : best), null)
    const average = rows.length ? Math.round(totalUsers / rows.length) : 0

    return {
      average,
      latestLabel: latest ? `${latest.newUsers.toLocaleString('en-US')} (${latest.monthLabel})` : '0',
      peakLabel: peak ? `${peak.newUsers.toLocaleString('en-US')} (${peak.monthLabel})` : '—',
      totalUsers,
    }
  }, [rows])

  const tableRows = useMemo(() => {
    const reversed = [...rows].reverse()
    const normalizedSearch = search.trim().toLowerCase()
    if (!normalizedSearch) return reversed
    return reversed.filter((row) => row.monthLabel.toLowerCase().includes(normalizedSearch))
  }, [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={UsersRound}
        eyebrow="Customer report"
        title="User Growth Report"
        description="Track monthly customer registrations and month-over-month acquisition momentum."
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={UsersRound}>{summary.totalUsers.toLocaleString('en-US')} total users</PageHeaderMeta>}
      />

      <MetricGrid columns={4}>
        <MetricCard
          title="Total New Users"
          value={summary.totalUsers.toLocaleString('en-US')}
          icon={UsersRound}
          tone="blue"
          isLoading={isLoading}
        />
        <MetricCard
          title="Latest Month"
          value={summary.latestLabel}
          icon={Calendar}
          tone="emerald"
          isLoading={isLoading}
        />
        <MetricCard
          title="Peak Month"
          value={summary.peakLabel}
          icon={Award}
          tone="amber"
          isLoading={isLoading}
        />
        <MetricCard
          title="Monthly Average"
          value={summary.average.toLocaleString('en-US')}
          icon={TrendingUp}
          tone="violet"
          isLoading={isLoading}
        />
      </MetricGrid>

      <Alert>{error}</Alert>

      <DashboardSection
        title="Monthly New Users Registration"
        description="Chronological registration curve across reported months"
        icon={<TrendingUp className="text-primary-600" />}
        bodyClassName="px-4 pb-5 pt-2 sm:px-5"
      >
        {rows.length > 0 ? (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rows} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="userGrowthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...chartGridProps} />
                <XAxis dataKey="monthLabel" {...chartAxisProps} />
                <YAxis {...chartAxisProps} />
                <Tooltip cursor={chartLineCursor} content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="newUsers"
                  name="New Users"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#userGrowthFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-slate-500">
            {isLoading ? 'Loading growth chart...' : 'No data available for the selected period.'}
          </p>
        )}
      </DashboardSection>

      <AdminDataTable
        actions={
          <>
            <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={loadReport}>
              <RefreshCcw size={14} />
              Refresh
            </AdminTableButton>
            <AdminTableButton onClick={() => window.print()}>
              <Printer size={14} />
              Print Report
            </AdminTableButton>
          </>
        }
        columns={columns}
        data={tableRows}
        emptyMessage="No data available for the selected period."
        isLoading={isLoading}
        onSearchChange={setSearch}
        pagination={{
          currentPage: 1,
          from: tableRows.length ? 1 : 0,
          lastPage: 1,
          to: tableRows.length,
          total: tableRows.length,
        }}
        resultLabel={`Showing ${tableRows.length} monthly periods`}
        search={search}
        searchPlaceholder="Filter by month (e.g. Jan 2026)"
      />
    </PageContainer>
  )
}
