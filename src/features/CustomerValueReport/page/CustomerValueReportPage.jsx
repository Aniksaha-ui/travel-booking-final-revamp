import { RefreshCcw, Trophy } from 'lucide-react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { customerValueColumns } from '../component/column.jsx'
import { CustomerValueOverview } from '../component/CustomerValueOverview.jsx'
import { CUSTOMER_VALUE_REPORT_COPY } from '../constants/customerValueReport.constants'
import useCustomerValueReport from '../hooks/useCustomerValueReport'
import { buildCustomerValueSummary } from '../utils/customerValueReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function CustomerValueReportPage() {
  const { error, isLoading, items, page, pagination, refresh, search, setPage, setSearch } = useCustomerValueReport()
  const summary = buildCustomerValueSummary(items)

  return (
    <PageContainer>
      <PageHeader
        icon={Trophy}
        eyebrow="Customer insight"
        title={CUSTOMER_VALUE_REPORT_COPY.title}
        description={CUSTOMER_VALUE_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Trophy}>{summary.topCustomerLabel}</PageHeaderMeta>}
      />

      <CustomerValueOverview isLoading={isLoading} summary={summary} />

      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={() => refresh()}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={customerValueColumns}
        data={items}
        emptyMessage="No customer value records found."
        isLoading={isLoading}
        onPageChange={setPage}
        onSearchChange={(value) => {
          if (page !== 1) {
            setPage(1)
          }

          setSearch(value)
        }}
        pagination={pagination}
        resultLabel={
          pagination
            ? `Showing ${pagination.from}-${pagination.to} of ${pagination.total} customers`
            : `Showing ${items.length} customers`
        }
        search={search}
        searchPlaceholder={CUSTOMER_VALUE_REPORT_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
