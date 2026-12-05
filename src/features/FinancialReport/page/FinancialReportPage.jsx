import { CircleDollarSign } from 'lucide-react'
import AdminDataTable from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { FINANCIAL_REPORT_COPY } from '../constants/financialReport.constants'
import useFinancialReport from '../hooks/useFinancialReport'
import { financialReportColumns } from '../component/column.jsx'
import { FinancialReportOverview } from '../component/FinancialReportOverview.jsx'
import { buildFinancialReportMetrics } from '../utils/financialReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function FinancialReportPage() {
  const { error, isLoading, items, page, pagination, search, setPage, setSearch } = useFinancialReport()
  const summary = buildFinancialReportMetrics(items)

  return (
    <PageContainer>
      <PageHeader
        icon={CircleDollarSign}
        eyebrow="Finance report"
        title={FINANCIAL_REPORT_COPY.title}
        description={FINANCIAL_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={
          <PageHeaderMeta icon={CircleDollarSign}>
            {pagination.total || items.length} matched financial years
          </PageHeaderMeta>
        }
      />

      <FinancialReportOverview isLoading={isLoading} rows={items} summary={summary} />

      <Alert>{error}</Alert>

      <AdminDataTable
        columns={financialReportColumns}
        data={items}
        emptyMessage="No financial report records found."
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
            ? `Showing ${pagination.from}-${pagination.to} of ${pagination.total} financial years`
            : `Showing ${items.length} financial years`
        }
        search={search}
        searchPlaceholder={FINANCIAL_REPORT_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
