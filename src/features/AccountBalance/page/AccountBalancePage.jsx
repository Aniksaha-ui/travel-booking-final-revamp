import { Landmark, RefreshCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { AccountBalanceOverview } from '../component/AccountBalanceOverview.jsx'
import { AccountHistoryDrawer } from '../component/AccountHistoryDrawer.jsx'
import { accountBalanceColumns } from '../component/column.jsx'
import { ACCOUNT_BALANCE_COPY } from '../constants/accountBalance.constants'
import useAccountBalance from '../hooks/useAccountBalance'
import { buildAccountBalanceMetrics } from '../utils/accountBalanceUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function AccountBalancePage() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const apiState = useAccountBalance()

  const typeFilters = useMemo(() => {
    const typeMap = new Map()

    apiState.items.forEach((item) => {
      if (!typeMap.has(item.typeKey)) {
        typeMap.set(item.typeKey, {
          key: item.typeKey,
          label: item.typeLabel,
        })
      }
    })

    return [
      { key: 'all', label: 'All Types' },
      ...[...typeMap.values()].sort((firstItem, secondItem) => firstItem.label.localeCompare(secondItem.label)),
    ]
  }, [apiState.items])

  const visibleRows = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return apiState.items.filter((item) => {
      const matchesType = typeFilter === 'all' || item.typeKey === typeFilter

      if (!matchesType) {
        return false
      }

      if (!normalizedSearch) {
        return true
      }

      return [item.accountName, item.accountNumber, item.typeLabel].join(' ').toLowerCase().includes(normalizedSearch)
    })
  }, [apiState.items, search, typeFilter])

  const metrics = useMemo(() => buildAccountBalanceMetrics(visibleRows), [visibleRows])
  const pagination = useMemo(
    () => ({
      currentPage: 1,
      from: visibleRows.length ? 1 : 0,
      lastPage: 1,
      to: visibleRows.length,
      total: visibleRows.length,
    }),
    [visibleRows.length],
  )

  const resultLabel = useMemo(() => {
    if (!visibleRows.length) {
      return 'No account balances found.'
    }

    const filterLabel = typeFilters.find((filter) => filter.key === typeFilter)?.label.toLowerCase() ?? 'all types'

    return `Showing ${visibleRows.length} account balances in ${filterLabel}`
  }, [typeFilter, typeFilters, visibleRows.length])

  return (
    <PageContainer>
      <PageHeader
        icon={Landmark}
        eyebrow="Finance report"
        title={ACCOUNT_BALANCE_COPY.title}
        description={ACCOUNT_BALANCE_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Landmark}>{apiState.items.length} tracked accounts</PageHeaderMeta>}
      />

      <AccountBalanceOverview isLoading={apiState.isLoading} metrics={metrics} />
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
        columns={accountBalanceColumns}
        data={visibleRows}
        emptyMessage="No account balances found."
        filters={
          <div className="refund-filter-group">
            {typeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className={`refund-filter-button ${typeFilter === filter.key ? 'is-active' : ''}`}
                onClick={() => setTypeFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        }
        isLoading={apiState.isLoading}
        onPageChange={() => {}}
        onSearchChange={setSearch}
        pagination={pagination}
        renderRowActions={(account) => (
          <button type="button" className="refund-action-button" onClick={() => apiState.openHistory(account)}>
            History
          </button>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="102px"
        search={search}
        searchPlaceholder={ACCOUNT_BALANCE_COPY.searchPlaceholder}
      />

      {apiState.historyOpen ? (
        <AccountHistoryDrawer
          error={apiState.historyError}
          isLoading={apiState.historyLoading}
          onClose={apiState.closeHistory}
          rows={apiState.historyItems}
          summary={apiState.historySummary}
          typeLabel={apiState.selectedTypeLabel}
        />
      ) : null}
    </PageContainer>
  )
}
