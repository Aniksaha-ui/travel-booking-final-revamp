import { AlertTriangle, Printer, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { lowPerformingPackagesColumns } from '../component/column.jsx'
import { LowPerformingPackagesOverview } from '../component/LowPerformingPackagesOverview.jsx'
import { LOW_PERFORMING_PACKAGES_COPY } from '../constants/lowPerformingPackages.constants'
import useLowPerformingPackages from '../hooks/useLowPerformingPackages'
import { filterLowPerformingPackages } from '../utils/lowPerformingPackagesUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function LowPerformingPackagesPage() {
  const { data, error, isLoading, refresh } = useLowPerformingPackages()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterLowPerformingPackages(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={AlertTriangle}
        tone="warning"
        eyebrow="Package report"
        title={LOW_PERFORMING_PACKAGES_COPY.title}
        description={LOW_PERFORMING_PACKAGES_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={
          <PageHeaderMeta icon={AlertTriangle} tone="warning">
            {summary.totalPackagesLabel} packages need attention
          </PageHeaderMeta>
        }
      />

      <LowPerformingPackagesOverview isLoading={isLoading} rows={filteredRows} />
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
              Export Data
            </AdminTableButton>
          </>
        }
        columns={lowPerformingPackagesColumns}
        data={filteredRows}
        emptyMessage="No low-performing packages identified. All packages are meeting expectations."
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
            ? `Showing ${filteredRows.length} filtered packages from ${rows.length} low-performing packages`
            : `Showing ${filteredRows.length} low-performing packages`
        }
        search={search}
        searchPlaceholder={LOW_PERFORMING_PACKAGES_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
