import { ClipboardList, MessageSquareText, ReceiptText, RefreshCcw } from 'lucide-react'
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { Button, PageContainer, PageHeader, Tooltip } from '../../../components/ui'
import { useGuideCollection } from '../hooks/useGuideCollection'
import { getAssignedPackages } from '../service/guidePackagesService'

export default function GuidePackagesPage() {
  const navigate = useNavigate()
  const load = useCallback((options) => getAssignedPackages(options), [])
  const state = useGuideCollection(load, 'Unable to load assigned packages.')

  const columns = [
    { id: 'serial', label: 'SL', width: '72px', render: (_, index) => (state.pagination.from || 1) + index },
    {
      id: 'package',
      label: 'Assigned Package',
      width: '42%',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.package_name || 'Unnamed package'}</p>
          <p className="mt-0.5 text-xs text-slate-500">Trip: {row.trip_name || '—'}</p>
        </div>
      ),
    },
    { id: 'trip', label: 'Trip', accessor: 'trip_name', width: '30%' },
  ]

  return (
    <PageContainer>
      <PageHeader
        icon={ClipboardList}
        eyebrow="Guide workspace"
        title="My Assigned Packages"
        description="Review your assigned trips, record expenses, and read traveller feedback from one place."
        actions={
          <Button variant="soft" icon={MessageSquareText} onClick={() => navigate('/guide/my-feedback/visa')}>
            Visa feedback
          </Button>
        }
      />

      <AdminDataTable
        columns={columns}
        data={state.items}
        emptyMessage="No packages are assigned to you yet."
        isLoading={state.isLoading}
        onPageChange={state.setPage}
        onSearchChange={(value) => {
          state.setPage(1)
          state.setSearch(value)
        }}
        pagination={state.pagination}
        search={state.search}
        searchPlaceholder="Search package or trip"
        resultLabel={`${state.pagination.total || state.items.length} assigned packages`}
        rowActionsWidth="200px"
        actions={
          <AdminTableButton onClick={state.refresh} disabled={state.isLoading}>
            <RefreshCcw size={16} />
            Refresh
          </AdminTableButton>
        }
        renderRowActions={(row) => (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="soft"
              icon={ReceiptText}
              onClick={() => navigate(`/guide/my-packageCosting/${row.id}`)}
            >
              Costing
            </Button>
            <Tooltip content="View feedback">
              <button
                className="routes-icon-button"
                type="button"
                aria-label="View feedback"
                onClick={() => navigate(`/guide/my-feedback/${row.id}`)}
              >
                <MessageSquareText size={16} />
              </button>
            </Tooltip>
          </div>
        )}
      />
    </PageContainer>
  )
}
