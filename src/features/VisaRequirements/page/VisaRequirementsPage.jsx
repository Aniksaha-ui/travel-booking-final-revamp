import { ClipboardList, Pencil, Plus, RefreshCcw } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { Button, PageContainer, PageHeader, Tooltip } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import { visaRequirementsColumns } from '../component/column.jsx'
import useVisaRequirements from '../hooks/useVisaRequirements'

export default function VisaRequirementsPage() {
  const navigate = useNavigate()
  const apiState = useVisaRequirements()
  const resultLabel = useMemo(() => {
    if (!apiState.items.length) return 'No visa requirements found.'
    const { from, to, total } = apiState.pagination
    return `Showing ${from || 1} to ${to || apiState.items.length} of ${total || apiState.items.length} requirements`
  }, [apiState.items.length, apiState.pagination])

  return (
    <PageContainer>
      <PageHeader
        icon={ClipboardList}
        eyebrow="Visa services"
        title="Visa Requirements"
        description="Define the documents each visa type requires, their upload rules, and display order."
        actions={
          <Button icon={Plus} onClick={() => navigate(`${APP_ROUTES.visaRequirements}/add`)}>
            Add Requirement
          </Button>
        }
      />

      <AdminDataTable
        actions={
          <AdminTableButton disabled={apiState.isLoading} onClick={() => apiState.refresh()}>
            <RefreshCcw size={16} />
            Refresh
          </AdminTableButton>
        }
        columns={visaRequirementsColumns}
        data={apiState.items}
        emptyMessage="No visa requirements found."
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(row) => (
          <Tooltip content="Edit">
            <button
              type="button"
              className="routes-icon-button"
              aria-label={`Edit ${row.documentName}`}
              onClick={() => navigate(`${APP_ROUTES.visaRequirements}/update/${row.id}`)}
            >
              <Pencil size={16} />
            </button>
          </Tooltip>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="72px"
        search={apiState.search}
        searchPlaceholder="Search documents, countries, or visa types"
      />
    </PageContainer>
  )
}
