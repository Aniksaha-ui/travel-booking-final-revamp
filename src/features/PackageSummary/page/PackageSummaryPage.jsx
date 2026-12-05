import { Activity, Baby, Package, RefreshCcw, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useToast } from '../../../components/common/Toaster'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import {
  Alert,
  Badge,
  MetricCard,
  MetricGrid,
  PageContainer,
  PageHeader,
  PageHeaderMeta,
} from '../../../components/ui'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { getPackageSummaryReport } from '../service/packageSummaryService'

const AUTO_REFRESH_MS = 60000

const DEFAULT_PAGINATION = {
  currentPage: 1,
  from: 0,
  lastPage: 1,
  to: 0,
  total: 0,
}

const packageSummaryColumns = [
  {
    id: 'packageId',
    header: 'Package ID',
    width: '110px',
    render: (row) => <span className="font-mono text-xs font-semibold text-primary-700">#{row.packageId}</span>,
  },
  {
    id: 'packageName',
    header: 'Package Name',
    render: (row) => <span className="font-semibold text-slate-900">{row.packageName}</span>,
  },
  {
    id: 'numberOfBookings',
    header: '# Bookings',
    render: (row) => <span className="font-semibold tabular-nums text-slate-900">{row.numberOfBookings}</span>,
  },
  {
    id: 'totalAdult',
    header: 'Adult',
    render: (row) => (
      <div className="flex items-center gap-2">
        <span className="font-medium tabular-nums text-slate-800">{row.totalAdult}</span>
        <Badge tone="blue">{row.adultPercent}%</Badge>
      </div>
    ),
  },
  {
    id: 'totalChild',
    header: 'Child',
    render: (row) => (
      <div className="flex items-center gap-2">
        <span className="font-medium tabular-nums text-slate-800">{row.totalChild}</span>
        <Badge tone="emerald">{row.childPercent}%</Badge>
      </div>
    ),
  },
  {
    id: 'totalPeople',
    header: 'Total Travelers',
    render: (row) => <span className="font-semibold tabular-nums text-slate-700">{row.totalPeople}</span>,
  },
]

export default function PackageSummaryPage() {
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

    const fetchSummary = async ({ silent = false } = {}) => {
      try {
        const result = await getPackageSummaryReport({ page, search: debouncedSearch })
        if (!active) return
        setRows(result.rows)
        setPagination(result.pagination)
        setError('')
      } catch (loadError) {
        if (!active) return
        const message = loadError.message || 'Unable to load package summary report.'
        setError(message)
        if (!silent) {
          toast.error(message)
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchSummary()
    const intervalId = window.setInterval(() => {
      void fetchSummary({ silent: true })
    }, AUTO_REFRESH_MS)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [debouncedSearch, page, refreshKey, toast])

  const loadSummary = useCallback(() => {
    setIsLoading(true)
    setRefreshKey((count) => count + 1)
  }, [])

  const metrics = useMemo(() => {
    const totalBookings = rows.reduce((sum, row) => sum + row.numberOfBookings, 0)
    const totalAdults = rows.reduce((sum, row) => sum + row.totalAdult, 0)
    const totalChildren = rows.reduce((sum, row) => sum + row.totalChild, 0)
    const totalTravelers = totalAdults + totalChildren
    const adultShare = totalTravelers ? Math.round((totalAdults / totalTravelers) * 100) : 0
    const childShare = totalTravelers ? 100 - adultShare : 0

    return {
      adultShare,
      childShare,
      packagesCount: pagination.total || rows.length,
      totalAdults,
      totalBookings,
      totalChildren,
    }
  }, [pagination.total, rows])

  return (
    <PageContainer>
      <PageHeader
        icon={Package}
        eyebrow="Package report"
        title="Package Summary Report"
        description="Live package-wise booking breakdown showing adult and child passenger distribution."
        back={<ReportHubBackLink />}
        meta={
          <PageHeaderMeta icon={Activity} tone="success">
            Live • Auto refresh 60s
          </PageHeaderMeta>
        }
      />

      <MetricGrid columns={4}>
        <MetricCard
          title="Tracked Packages"
          value={metrics.packagesCount}
          icon={Package}
          tone="blue"
          isLoading={isLoading}
        />
        <MetricCard
          title="Total Bookings"
          value={metrics.totalBookings}
          icon={Activity}
          tone="cyan"
          isLoading={isLoading}
        />
        <MetricCard
          title="Adult Travelers"
          value={metrics.totalAdults}
          icon={Users}
          tone="emerald"
          isLoading={isLoading}
          hint={`${metrics.adultShare}% of travelers on page`}
        />
        <MetricCard
          title="Child Travelers"
          value={metrics.totalChildren}
          icon={Baby}
          tone="amber"
          isLoading={isLoading}
          hint={`${metrics.childShare}% of travelers on page`}
        />
      </MetricGrid>

      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={() => loadSummary()}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={packageSummaryColumns}
        data={rows}
        emptyMessage="No package summary records found."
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
        searchPlaceholder="Search by package name or ID"
      />
    </PageContainer>
  )
}
