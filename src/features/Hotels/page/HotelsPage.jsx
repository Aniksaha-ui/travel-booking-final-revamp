import { Eye, Hotel, Pencil, Plus, RefreshCcw } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { APP_ROUTES } from '../../../constants/routes'
import { hotelColumns } from '../component/column.jsx'
import { HotelDetailsDrawer } from '../component/HotelDetailsDrawer.jsx'
import { HotelsOverview } from '../component/HotelsOverview.jsx'
import { HOTELS_PAGE_COPY } from '../constants/hotels.constants'
import useHotels from '../hooks/useHotels'
import { buildHotelMetrics } from '../utils/hotelsUtils'
import { Alert, Button, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function HotelsPage() {
  const navigate = useNavigate()
  const apiState = useHotels()
  const metrics = useMemo(() => buildHotelMetrics(apiState.items), [apiState.items])

  const resultLabel = useMemo(() => {
    if (!apiState.pagination.total && !apiState.items.length) {
      return 'No hotels found.'
    }

    const rangeLabel =
      apiState.pagination.from && apiState.pagination.to
        ? `${apiState.pagination.from}-${apiState.pagination.to}`
        : `${apiState.items.length}`

    return `Showing ${rangeLabel} of ${apiState.pagination.total || apiState.items.length} hotels`
  }, [apiState.items.length, apiState.pagination.from, apiState.pagination.to, apiState.pagination.total])

  return (
    <PageContainer>
      <PageHeader
        icon={Hotel}
        eyebrow="Catalog"
        title={HOTELS_PAGE_COPY.title}
        description={HOTELS_PAGE_COPY.subtitle}
        meta={
          <PageHeaderMeta icon={Hotel}>
            {apiState.pagination.total || apiState.items.length} matched hotels
          </PageHeaderMeta>
        }
        actions={
          <Button icon={Plus} onClick={() => navigate(`${APP_ROUTES.hotels}/add`)}>
            {HOTELS_PAGE_COPY.newButtonLabel}
          </Button>
        }
      />

      <HotelsOverview isLoading={apiState.isLoading} metrics={metrics} />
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
        columns={hotelColumns}
        data={apiState.items}
        emptyMessage="No hotels found."
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(hotelItem) => (
          <div className="routes-table__actions">
            <button
              type="button"
              className="routes-icon-button"
              aria-label={`View ${hotelItem.name}`}
              disabled={apiState.loadingHotelId === hotelItem.id}
              onClick={() => apiState.openDetails(hotelItem)}
            >
              <Eye size={15} />
            </button>
            <button
              type="button"
              className="routes-icon-button"
              aria-label={`Edit ${hotelItem.name}`}
              onClick={() => navigate(`${APP_ROUTES.hotels}/update/${hotelItem.id}`)}
            >
              <Pencil size={15} />
            </button>
          </div>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="88px"
        search={apiState.search}
        searchPlaceholder={HOTELS_PAGE_COPY.searchPlaceholder}
      />

      {apiState.detailsOpen ? (
        <HotelDetailsDrawer
          error={apiState.detailsError}
          fallbackHotel={apiState.selectedHotel}
          hotel={apiState.details}
          isLoading={apiState.detailsLoading}
          onClose={apiState.closeDetails}
        />
      ) : null}
    </PageContainer>
  )
}
