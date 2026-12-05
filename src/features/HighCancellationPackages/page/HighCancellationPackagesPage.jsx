import { AlertTriangle, Printer, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { highCancellationPackagesColumns } from '../component/column.jsx'
import { HighCancellationPackagesOverview } from '../component/HighCancellationPackagesOverview.jsx'
import { HIGH_CANCELLATION_PACKAGES_COPY } from '../constants/highCancellationPackages.constants'
import useHighCancellationPackages from '../hooks/useHighCancellationPackages'
import { filterHighCancellationRows } from '../utils/highCancellationPackagesUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function HighCancellationPackagesPage() {
  const { data, error, isLoading, refresh } = useHighCancellationPackages()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterHighCancellationRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={AlertTriangle}
        tone="warning"
        eyebrow="Package report"
        title={HIGH_CANCELLATION_PACKAGES_COPY.title}
        description={HIGH_CANCELLATION_PACKAGES_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={
          <PageHeaderMeta icon={AlertTriangle} tone="warning">
            {summary.averageCancellationRateLabel} average cancellation rate
          </PageHeaderMeta>
        }
      />

      <HighCancellationPackagesOverview isLoading={isLoading} rows={filteredRows} summary={summary} />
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
        columns={highCancellationPackagesColumns}
        data={filteredRows}
        emptyMessage="No high cancellation data found."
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
            ? `Showing ${filteredRows.length} filtered packages from ${rows.length} cancellation records`
            : `Showing ${filteredRows.length} cancellation records`
        }
        search={search}
        searchPlaceholder={HIGH_CANCELLATION_PACKAGES_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
