import { Eye, Package, Plus } from 'lucide-react'
import { useState } from 'react'
import AdminDataTable from '../../../components/ui/AdminDataTable'
import { useToast } from '../../../components/common/Toaster'
import { packageColumns } from '../component/column.jsx'
import { PackageDetailsDrawer } from '../component/PackageDetailsDrawer.jsx'
import { PackageFormModal } from '../component/PackageFormModal.jsx'
import { PackageManagementOverview } from '../component/PackageManagementOverview.jsx'
import { PACKAGES_PAGE_COPY, EMPTY_PACKAGE_DETAILS } from '../constants/packages.constants.jsx'
import usePackageFormOptions from '../hooks/usePackageFormOptions'
import usePackages from '../hooks/usePackages'
import { resolveDropdownOptionId, toPackageFormData } from '../utils/packageUtils'
import { Alert, Button, PageContainer, PageHeader } from '../../../components/ui'

export default function PackagesPage() {
  const toast = useToast()
  const apiState = usePackages()
  const optionsState = usePackageFormOptions()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [detailsState, setDetailsState] = useState({
    details: EMPTY_PACKAGE_DETAILS,
    isLoading: false,
    open: false,
    packageItem: null,
  })

  const handleOpenDetails = async (packageItem) => {
    setDetailsState({
      details: EMPTY_PACKAGE_DETAILS,
      isLoading: true,
      open: true,
      packageItem,
    })

    try {
      const details = await apiState.fetchDetails(packageItem.id)
      setDetailsState({
        details,
        isLoading: false,
        open: true,
        packageItem,
      })
    } catch (error) {
      toast.error(error.message || 'Unable to load package details.')
      setDetailsState({
        details: EMPTY_PACKAGE_DETAILS,
        isLoading: false,
        open: false,
        packageItem: null,
      })
    }
  }

  const handleCreatePackage = async (values) => {
    const payload = {
      ...values,
      guide_id: resolveDropdownOptionId(optionsState.guides, values.guide_id),
      trip_id: resolveDropdownOptionId(optionsState.trips, values.trip_id),
    }
    const wasCreated = await apiState.createItem(toPackageFormData(payload))

    if (wasCreated) {
      setCreateModalOpen(false)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={Package}
        eyebrow="Catalog"
        title={PACKAGES_PAGE_COPY.title}
        description={PACKAGES_PAGE_COPY.subtitle}
        actions={
          <Button icon={Plus} onClick={() => setCreateModalOpen(true)}>
            {PACKAGES_PAGE_COPY.newButtonLabel}
          </Button>
        }
      />

      <PackageManagementOverview packages={apiState.items} />
      <Alert>{apiState.error}</Alert>

      <AdminDataTable
        columns={packageColumns}
        data={apiState.items}
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(packageItem) => (
          <div className="routes-table__actions">
            <button
              type="button"
              className="routes-icon-button"
              aria-label={`View ${packageItem.name}`}
              onClick={() => handleOpenDetails(packageItem)}
            >
              <Eye size={15} />
            </button>
          </div>
        )}
        resultLabel={`Showing ${apiState.pagination.from}-${apiState.pagination.to} of ${apiState.pagination.total} package results`}
        rowActionsWidth="64px"
        search={apiState.search}
        searchPlaceholder={PACKAGES_PAGE_COPY.searchPlaceholder}
      />

      {createModalOpen ? (
        <PackageFormModal
          guideOptions={optionsState.guides}
          isMutating={apiState.isMutating}
          onClose={() => setCreateModalOpen(false)}
          onSubmit={handleCreatePackage}
          optionsLoading={optionsState.isLoading}
          tripOptions={optionsState.trips}
        />
      ) : null}

      {detailsState.open ? (
        <PackageDetailsDrawer
          details={detailsState.details}
          isLoading={detailsState.isLoading}
          onClose={() =>
            setDetailsState({
              details: EMPTY_PACKAGE_DETAILS,
              isLoading: false,
              open: false,
              packageItem: null,
            })
          }
          packageItem={detailsState.packageItem}
        />
      ) : null}
    </PageContainer>
  )
}
