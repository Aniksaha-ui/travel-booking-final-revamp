import { CreditCard, Pencil, Plus, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { APP_ROUTES } from '../../../constants/routes'
import { onlinePaymentConfigColumns } from '../component/column.jsx'
import { OnlinePaymentConfigOverview } from '../component/OnlinePaymentConfigOverview.jsx'
import { ONLINE_PAYMENT_CONFIG_PAGE_COPY } from '../constants/onlinePaymentConfig.constants'
import useOnlinePaymentConfig from '../hooks/useOnlinePaymentConfig'
import {
  buildOnlinePaymentConfigMetrics,
  buildOnlinePaymentStatusFilters,
  filterOnlinePaymentConfigByStatus,
} from '../utils/onlinePaymentConfigUtils'
import { Alert, Button, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function OnlinePaymentConfigPage() {
  const navigate = useNavigate()
  const apiState = useOnlinePaymentConfig()
  const [statusFilter, setStatusFilter] = useState('all')
  const visibleConfigurations = useMemo(
    () => filterOnlinePaymentConfigByStatus(apiState.items, statusFilter),
    [apiState.items, statusFilter],
  )
  const metrics = useMemo(() => buildOnlinePaymentConfigMetrics(apiState.items), [apiState.items])
  const statusFilters = useMemo(() => buildOnlinePaymentStatusFilters(apiState.items), [apiState.items])

  const resultLabel = useMemo(() => {
    if (!apiState.pagination.total && !apiState.items.length) {
      return 'No configurations found.'
    }

    const filterLabel =
      statusFilters.find((filter) => filter.key === statusFilter)?.label.toLowerCase() ?? 'all configs'
    const rangeLabel =
      apiState.pagination.from && apiState.pagination.to
        ? `${apiState.pagination.from}-${apiState.pagination.to}`
        : `${visibleConfigurations.length}`

    return `Showing ${visibleConfigurations.length} ${filterLabel} on this page • ${rangeLabel} of ${apiState.pagination.total || apiState.items.length} matched records`
  }, [
    apiState.items.length,
    apiState.pagination.from,
    apiState.pagination.to,
    apiState.pagination.total,
    statusFilter,
    statusFilters,
    visibleConfigurations.length,
  ])

  return (
    <PageContainer>
      <PageHeader
        icon={CreditCard}
        eyebrow="Settings"
        title={ONLINE_PAYMENT_CONFIG_PAGE_COPY.title}
        description={ONLINE_PAYMENT_CONFIG_PAGE_COPY.subtitle}
        meta={
          <PageHeaderMeta icon={CreditCard}>
            {apiState.pagination.total || apiState.items.length} matched configs
          </PageHeaderMeta>
        }
        actions={
          <Button icon={Plus} onClick={() => navigate(`${APP_ROUTES.onlinePaymentConfig}/add`)}>
            {ONLINE_PAYMENT_CONFIG_PAGE_COPY.newButtonLabel}
          </Button>
        }
      />

      <OnlinePaymentConfigOverview isLoading={apiState.isLoading} metrics={metrics} />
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
        columns={onlinePaymentConfigColumns}
        data={visibleConfigurations}
        emptyMessage="No configurations found."
        filters={
          <div className="refund-filter-group">
            {statusFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`refund-filter-button ${statusFilter === filter.key ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        }
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(configuration) => (
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            onClick={() => navigate(`${APP_ROUTES.onlinePaymentConfig}/update/${configuration.id}`)}
          >
            <Pencil size={13} />
            Edit
          </button>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="96px"
        search={apiState.search}
        searchPlaceholder={ONLINE_PAYMENT_CONFIG_PAGE_COPY.searchPlaceholder}
      />
    </PageContainer>
  )
}
