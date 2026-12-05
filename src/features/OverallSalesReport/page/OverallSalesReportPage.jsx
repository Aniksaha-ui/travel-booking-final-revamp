import { CircleDollarSign, Printer, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { SalesReportTabs } from '../../SalesReports/component/SalesReportTabs.jsx'
import { overallSalesColumns } from '../component/column.jsx'
import { OverallSalesOverview } from '../component/OverallSalesOverview.jsx'
import { OVERALL_SALES_REPORT_COPY } from '../constants/overallSalesReport.constants'
import useOverallSalesReport from '../hooks/useOverallSalesReport'
import { filterOverallSalesRows } from '../utils/overallSalesReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function OverallSalesReportPage() {
  const { data, error, isLoading, refresh } = useOverallSalesReport()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterOverallSalesRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={CircleDollarSign}
        eyebrow="Sales report"
        title={OVERALL_SALES_REPORT_COPY.title}
        description={OVERALL_SALES_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={CircleDollarSign}>{summary.totalSalesLabel} collected</PageHeaderMeta>}
      />

      <SalesReportTabs />
      <OverallSalesOverview isLoading={isLoading} summary={summary} />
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
        columns={overallSalesColumns}
        data={filteredRows}
        emptyMessage="No overall sales data found."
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
            ? `Showing ${filteredRows.length} filtered sources from ${rows.length} total sources`
            : `Showing ${filteredRows.length} sales sources`
        }
        search={search}
        searchPlaceholder={OVERALL_SALES_REPORT_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
