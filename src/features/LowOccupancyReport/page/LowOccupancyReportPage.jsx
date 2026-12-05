import { AlertTriangle, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { lowOccupancyColumns } from '../component/column.jsx'
import { LowOccupancyReportOverview } from '../component/LowOccupancyReportOverview.jsx'
import { LOW_OCCUPANCY_REPORT_COPY } from '../constants/lowOccupancyReport.constants'
import useLowOccupancyReport from '../hooks/useLowOccupancyReport'
import { filterLowOccupancyRows } from '../utils/lowOccupancyReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function LowOccupancyReportPage() {
  const { data, error, isLoading, refresh } = useLowOccupancyReport()
  const { rows, summary } = data
  const [search, setSearch] = useState('')

  const filteredRows = useMemo(() => filterLowOccupancyRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={AlertTriangle}
        tone="warning"
        eyebrow="Trip report"
        title={LOW_OCCUPANCY_REPORT_COPY.title}
        description={LOW_OCCUPANCY_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={
          <PageHeaderMeta icon={AlertTriangle} tone="warning">
            {summary.flaggedTripsLabel} trips need attention
          </PageHeaderMeta>
        }
      />

      <LowOccupancyReportOverview isLoading={isLoading} rows={filteredRows} />
      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={refresh}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={lowOccupancyColumns}
        data={filteredRows}
        emptyMessage="No low occupancy trips are currently identified."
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
            ? `Showing ${filteredRows.length} filtered trips from ${rows.length} flagged trips`
            : `Showing ${filteredRows.length} flagged trips`
        }
        search={search}
        searchPlaceholder={LOW_OCCUPANCY_REPORT_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
