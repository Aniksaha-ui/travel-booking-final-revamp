import { Eye, Pencil, Plus, ReceiptText } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AdminDataTable from '../../../components/ui/AdminDataTable'
import { Button, PageContainer, PageHeader, RecordDrawer, Tooltip } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { useGuideCollection } from '../hooks/useGuideCollection'
import { getPackageCostings } from '../service/guidePackagesService'

const formatAmount = (value) => `৳ ${Number(value || 0).toLocaleString()}`
const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : '—')

export default function GuidePackageCostingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [selected, setSelected] = useState(null)
  const load = useCallback((options) => getPackageCostings(id, options), [id])
  const state = useGuideCollection(load, 'Unable to load package costing.')

  const columns = [
    { id: 'serial', label: 'SL', width: '72px', render: (_, index) => (state.pagination.from || 1) + index },
    { id: 'type', label: 'Cost Type', accessor: 'cost_type', width: '32%' },
    {
      id: 'amount',
      label: 'Amount',
      width: '24%',
      render: (row) => (
        <span className="font-semibold tabular-nums text-emerald-700">{formatAmount(row.cost_amount)}</span>
      ),
    },
    { id: 'date', label: 'Recorded', width: '22%', render: (row) => formatDate(row.created_at) },
  ]

  return (
    <PageContainer>
      <PageHeader
        icon={ReceiptText}
        eyebrow="Guide workspace"
        title="Package Costing"
        description="Record and review expenses for this package."
        backTo={APP_ROUTES.guidePackages}
        backLabel="Assigned packages"
        actions={
          <Button icon={Plus} onClick={() => navigate(`/guide/my-packageCosting/addCosting/${id}`)}>
            Add Cost
          </Button>
        }
      />

      <AdminDataTable
        columns={columns}
        data={state.items}
        emptyMessage="No cost entries have been added."
        isLoading={state.isLoading}
        onPageChange={state.setPage}
        onSearchChange={(value) => {
          state.setPage(1)
          state.setSearch(value)
        }}
        pagination={state.pagination}
        search={state.search}
        searchPlaceholder="Search cost type or amount"
        resultLabel={`${state.pagination.total || state.items.length} cost entries`}
        rowActionsWidth="100px"
        renderRowActions={(row) => (
          <div className="routes-table__actions">
            <Tooltip content="View details">
              <button
                className="routes-icon-button"
                type="button"
                aria-label="View details"
                onClick={() => setSelected(row)}
              >
                <Eye size={16} />
              </button>
            </Tooltip>
            <Tooltip content="Edit cost">
              <button
                className="routes-icon-button"
                type="button"
                aria-label="Edit cost"
                onClick={() => navigate(`/guide/my-packageCosting/addCosting/${id}/${row.id}`)}
              >
                <Pencil size={16} />
              </button>
            </Tooltip>
          </div>
        )}
      />

      <RecordDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow="Cost entry"
        title={selected?.cost_type ?? 'Cost entry'}
        recordId={selected?.id ? `#${selected.id}` : undefined}
        width="xl"
        headerAction={
          selected ? (
            <Button
              variant="secondary"
              size="sm"
              icon={Pencil}
              onClick={() => navigate(`/guide/my-packageCosting/addCosting/${id}/${selected.id}`)}
            >
              Edit
            </Button>
          ) : null
        }
        hero={
          selected
            ? {
                icon: ReceiptText,
                tone: 'emerald',
                overline: 'Amount spent',
                value: formatAmount(selected.cost_amount),
                valueClassName: 'tabular-nums text-emerald-700',
                meta: `Recorded ${formatDate(selected.created_at)}`,
              }
            : undefined
        }
        details={
          selected
            ? [
                { label: 'Cost type', value: selected.cost_type },
                { label: 'Recorded', value: formatDate(selected.created_at) },
                {
                  label: 'Description',
                  value: (
                    <span className="whitespace-pre-wrap leading-6">
                      {selected.description || 'No description provided.'}
                    </span>
                  ),
                  fullWidth: true,
                },
              ]
            : []
        }
      />
    </PageContainer>
  )
}
