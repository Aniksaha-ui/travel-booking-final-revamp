import { BriefcaseBusiness, RefreshCcw } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { APP_ROUTES } from '../../../constants/routes'
import { visaApplicationsColumns } from '../component/column.jsx'
import { VisaApplicationsOverview } from '../component/VisaApplicationsOverview.jsx'
import { VISA_APPLICATIONS_PAGE_COPY } from '../constants/visaApplications.constants'
import useVisaApplications from '../hooks/useVisaApplications'
import { buildVisaApplicationMetrics } from '../utils/visaApplicationsUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function VisaApplicationsPage() {
  const navigate = useNavigate()
  const apiState = useVisaApplications()
  const metrics = useMemo(() => buildVisaApplicationMetrics(apiState.items), [apiState.items])

  const resultLabel = useMemo(() => {
    if (!apiState.pagination.total && !apiState.items.length) {
      return 'No visa applications found.'
    }

    const rangeLabel =
      apiState.pagination.from && apiState.pagination.to
        ? `${apiState.pagination.from}-${apiState.pagination.to}`
        : `${apiState.items.length}`

    return `Showing ${rangeLabel} of ${apiState.pagination.total || apiState.items.length} visa applications`
  }, [apiState.items.length, apiState.pagination.from, apiState.pagination.to, apiState.pagination.total])

  return (
    <PageContainer>
      <PageHeader
        icon={BriefcaseBusiness}
        eyebrow="Visa services"
        title={VISA_APPLICATIONS_PAGE_COPY.title}
        description={VISA_APPLICATIONS_PAGE_COPY.subtitle}
        meta={
          <PageHeaderMeta icon={BriefcaseBusiness}>
            {apiState.pagination.total || apiState.items.length} matched applications
          </PageHeaderMeta>
        }
      />

      <VisaApplicationsOverview metrics={metrics} pagination={apiState.pagination} />
      <Alert>{apiState.error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton
            className={apiState.isLoading ? 'opacity-60' : ''}
            disabled={apiState.isLoading}
            onClick={() => apiState.refresh()}
          >
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={visaApplicationsColumns}
        data={apiState.items}
        emptyMessage="No visa applications found."
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(application) => (
          <button
            type="button"
            className="refund-action-button"
            onClick={() => navigate(`${APP_ROUTES.visaApplications}/${application.id}`)}
          >
            View
          </button>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="88px"
        search={apiState.search}
        searchPlaceholder={VISA_APPLICATIONS_PAGE_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
