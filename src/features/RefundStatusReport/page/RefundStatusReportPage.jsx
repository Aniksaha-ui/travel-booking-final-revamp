import { Banknote, CheckCircle2, PieChart as PieChartIcon, Printer, RefreshCcw, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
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
import { CHART_SERIES } from '../../../components/ui/chartTheme'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { getRefundStatusReport } from '../service/refundStatusReportService'

const formatAmount = (val) =>
  Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const columns = [
  {
    id: 'status',
    header: 'Status',
    render: (row) => {
      const normalized = row.status.toLowerCase()
      const tone = normalized === 'disbursed' || normalized === 'completed' ? 'emerald' : 'amber'
      return (
        <Badge tone={tone} className="capitalize">
          {row.status}
        </Badge>
      )
    },
  },
  {
    id: 'totalRefunds',
    header: 'Total Refunds',
    render: (row) => <span className="font-semibold tabular-nums text-slate-900">{row.totalRefunds}</span>,
  },
  {
    id: 'totalAmount',
    header: 'Total Amount',
    render: (row) => <span className="font-semibold tabular-nums text-slate-900">BDT {row.totalAmountLabel}</span>,
  },
]

export default function RefundStatusReportPage() {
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
        const data = await getRefundStatusReport()
        if (!active) return
        setRows(data)
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load refund status report.'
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
    const totalRefunds = rows.reduce((sum, row) => sum + row.totalRefunds, 0)
    const totalAmount = rows.reduce((sum, row) => sum + row.totalAmount, 0)
    const disbursedRow = rows.find((row) => row.status.toLowerCase() === 'disbursed')
    const disbursedRatio = totalRefunds && disbursedRow ? Math.round((disbursedRow.totalRefunds / totalRefunds) * 100) : 0

    return {
      disbursedRatio,
      statusCount: rows.length,
      totalAmountLabel: `BDT ${formatAmount(totalAmount)}`,
      totalRefunds,
    }
  }, [rows])

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return rows
    return rows.filter((row) => row.status.toLowerCase().includes(query))
  }, [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={RotateCcw}
        eyebrow="Booking report"
        title="Refund Status Report"
        description="Analyze refund request volume and total disbursement amounts grouped by status."
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Banknote}>{summary.totalAmountLabel}</PageHeaderMeta>}
      />

      <MetricGrid columns={4}>
        <MetricCard
          title="Total Refunds"
          value={summary.totalRefunds}
          icon={RotateCcw}
          tone="blue"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Refund Amount"
          value={summary.totalAmountLabel}
          icon={Banknote}
          tone="amber"
          isLoading={isLoading}
        />
        <MetricCard
          title="Disbursed Share"
          value={`${summary.disbursedRatio}%`}
          icon={CheckCircle2}
          tone="emerald"
          isLoading={isLoading}
        />
        <MetricCard
          title="Status Categories"
          value={summary.statusCount}
          icon={PieChartIcon}
          tone="violet"
          isLoading={isLoading}
        />
      </MetricGrid>

      <Alert>{error}</Alert>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardSection
          title="Refunds by Status (Count)"
          description="Share of refund requests in each status"
          icon={<PieChartIcon className="text-primary-600" />}
          bodyClassName="px-4 pb-5 pt-2 sm:px-5"
        >
          {rows.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rows}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={88}
                    dataKey="totalRefunds"
                    nameKey="status"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {rows.map((entry, index) => (
                      <Cell key={entry.id} fill={CHART_SERIES[index % CHART_SERIES.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              {isLoading ? 'Loading refund count chart...' : 'No refund data found.'}
            </p>
          )}
        </DashboardSection>

        <DashboardSection
          title="Refunds by Status (Amount)"
          description="Share of total refund value by status"
          icon={<Banknote className="text-emerald-600" />}
          bodyClassName="px-4 pb-5 pt-2 sm:px-5"
        >
          {rows.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rows}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={88}
                    dataKey="totalAmount"
                    nameKey="status"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {rows.map((entry, index) => (
                      <Cell key={entry.id} fill={CHART_SERIES[index % CHART_SERIES.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip formatter={(val) => `BDT ${formatAmount(val)}`} />} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              {isLoading ? 'Loading refund amount chart...' : 'No refund data found.'}
            </p>
          )}
        </DashboardSection>
      </div>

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
        data={filteredRows}
        emptyMessage="No refund data found."
        isLoading={isLoading}
        onSearchChange={setSearch}
        pagination={{
          currentPage: 1,
          from: filteredRows.length ? 1 : 0,
          lastPage: 1,
          to: filteredRows.length,
          total: filteredRows.length,
        }}
        resultLabel={`Showing ${filteredRows.length} refund statuses`}
        search={search}
        searchPlaceholder="Filter by status"
      />
    </PageContainer>
  )
}
