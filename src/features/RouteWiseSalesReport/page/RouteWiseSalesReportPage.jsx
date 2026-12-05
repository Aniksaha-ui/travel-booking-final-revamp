import { Printer, RefreshCcw, Route } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { SalesReportTabs } from '../../SalesReports/component/SalesReportTabs.jsx'
import { routeWiseSalesColumns } from '../component/column.jsx'
import { RouteWiseSalesOverview } from '../component/RouteWiseSalesOverview.jsx'
import { ROUTE_WISE_SALES_REPORT_COPY } from '../constants/routeWiseSalesReport.constants'
import useRouteWiseSalesReport from '../hooks/useRouteWiseSalesReport'
import { filterRouteWiseSalesRows } from '../utils/routeWiseSalesReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function RouteWiseSalesReportPage() {
  const { data, error, isLoading, refresh } = useRouteWiseSalesReport()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterRouteWiseSalesRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={Route}
        eyebrow="Sales report"
        title={ROUTE_WISE_SALES_REPORT_COPY.title}
        description={ROUTE_WISE_SALES_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Route}>{summary.totalRevenueLabel} routed</PageHeaderMeta>}
      />

      <SalesReportTabs />
      <RouteWiseSalesOverview isLoading={isLoading} summary={summary} />
      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <>
            <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={refresh}>
              <RefreshCcw size={14} />
              Refresh
            </AdminTableButton>
            <AdminTableButton onClick={() => window.print()}>
              <Printer size={14} />
              Print Report
            </AdminTableButton>
          </>
        }
        columns={routeWiseSalesColumns}
        data={filteredRows}
        emptyMessage="No route wise sales data found."
        isLoading={isLoading}
        pagination={{
          currentPage: 1,
          from: filteredRows.length ? 1 : 0,
          lastPage: 1,
          to: filteredRows.length,
          total: filteredRows.length,
        }}
        resultLabel={
          search
            ? `Showing ${filteredRows.length} filtered routes from ${rows.length} total routes`
            : `Showing ${filteredRows.length} routes`
        }
        search={search}
        searchPlaceholder={ROUTE_WISE_SALES_REPORT_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
