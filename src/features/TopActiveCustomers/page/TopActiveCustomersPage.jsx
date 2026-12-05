import { RefreshCcw, Trophy } from 'lucide-react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { topActiveCustomersColumns } from '../component/column.jsx'
import { TopActiveCustomersOverview } from '../component/TopActiveCustomersOverview.jsx'
import { TOP_ACTIVE_CUSTOMERS_COPY } from '../constants/topActiveCustomers.constants'
import useTopActiveCustomers from '../hooks/useTopActiveCustomers'
import { buildTopActiveCustomersSummary } from '../utils/topActiveCustomersUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function TopActiveCustomersPage() {
  const { error, isLoading, items, refresh, search, setSearch } = useTopActiveCustomers()
  const summary = buildTopActiveCustomersSummary(items)
  const pagination = {
    currentPage: 1,
    from: items.length ? 1 : 0,
    lastPage: 1,
    to: items.length,
    total: items.length,
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Trophy}
        eyebrow="Customer insight"
        title={TOP_ACTIVE_CUSTOMERS_COPY.title}
        description={TOP_ACTIVE_CUSTOMERS_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Trophy}>{summary.topCustomerLabel}</PageHeaderMeta>}
      />

      <TopActiveCustomersOverview isLoading={isLoading} summary={summary} />

      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={() => refresh()}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={topActiveCustomersColumns}
        data={items}
        emptyMessage="No active customer records found."
        isLoading={isLoading}
        onSearchChange={setSearch}
        pagination={pagination}
        resultLabel={`Showing top ${items.length} customers`}
        search={search}
        searchPlaceholder={TOP_ACTIVE_CUSTOMERS_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
