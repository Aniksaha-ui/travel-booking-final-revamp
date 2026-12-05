import { BusFront, Eye, RefreshCcw } from 'lucide-react'
import { useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { useToast } from '../../../components/common/Toaster'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { VehicleSeatLayoutDrawer } from '../component/VehicleSeatLayoutDrawer.jsx'
import { VehicleWiseSeatReportOverview } from '../component/VehicleWiseSeatReportOverview.jsx'
import { vehicleWiseSeatReportColumns } from '../component/column.jsx'
import { VEHICLE_WISE_SEAT_REPORT_COPY } from '../constants/vehicleWiseSeatReport.constants'
import useVehicleWiseSeatReport from '../hooks/useVehicleWiseSeatReport'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

const emptySeatLayoutState = {
  isLoading: false,
  open: false,
  seats: [],
  vehicle: null,
}

export default function VehicleWiseSeatReportPage() {
  const toast = useToast()
  const { data, error, fetchVehicleSeatLayout, isLoading, page, refresh, search, setPage, setSearch } =
    useVehicleWiseSeatReport()
  const { pagination, rows, summary } = data
  const [seatLayoutState, setSeatLayoutState] = useState(emptySeatLayoutState)

  const handleOpenSeatLayout = async (vehicle) => {
    setSeatLayoutState({
      isLoading: true,
      open: true,
      seats: [],
      vehicle,
    })

    try {
      const response = await fetchVehicleSeatLayout(vehicle.vehicleId)
      setSeatLayoutState({
        isLoading: false,
        open: true,
        seats: response.seats,
        vehicle,
      })
    } catch (loadError) {
      toast.error(loadError.message || 'Unable to load vehicle seat layout.')
      setSeatLayoutState(emptySeatLayoutState)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={BusFront}
        eyebrow="Fleet report"
        title={VEHICLE_WISE_SEAT_REPORT_COPY.title}
        description={VEHICLE_WISE_SEAT_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={BusFront}>{summary.totalSeatsLabel} on this page</PageHeaderMeta>}
      />

      <VehicleWiseSeatReportOverview isLoading={isLoading} rows={rows} />
      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={refresh}>
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={vehicleWiseSeatReportColumns}
        data={rows}
        emptyMessage="No vehicle seat report records found."
        isLoading={isLoading}
        onPageChange={setPage}
        onSearchChange={(value) => {
          if (page !== 1) {
            setPage(1)
          }

          setSearch(value)
        }}
        pagination={pagination}
        renderRowActions={(vehicle) => (
          <div className="routes-table__actions">
            <button
              type="button"
              className="routes-icon-button"
              aria-label={`View seat layout for ${vehicle.vehicleName}`}
              onClick={() => handleOpenSeatLayout(vehicle)}
            >
              <Eye size={15} />
            </button>
          </div>
        )}
        resultLabel={
          pagination
            ? `Showing ${pagination.from}-${pagination.to} of ${pagination.total} vehicles`
            : `Showing ${rows.length} vehicles`
        }
        rowActionsWidth="64px"
        search={search}
        searchPlaceholder={VEHICLE_WISE_SEAT_REPORT_COPY.searchPlaceholder}
      />

      {seatLayoutState.open ? (
        <VehicleSeatLayoutDrawer
          isLoading={seatLayoutState.isLoading}
          onClose={() => setSeatLayoutState(emptySeatLayoutState)}
          seats={seatLayoutState.seats}
          vehicle={seatLayoutState.vehicle}
          key={seatLayoutState.vehicle?.vehicleId ?? 'vehicle-seat-layout'}
        />
      ) : null}
    </PageContainer>
  )
}
