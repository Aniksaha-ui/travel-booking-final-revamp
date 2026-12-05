import { Printer, RefreshCcw, Ticket } from 'lucide-react'
import { useMemo, useState } from 'react'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { ReportHubBackLink } from '../../Reports/component/ReportHubBackLink.jsx'
import { SalesReportTabs } from '../../SalesReports/component/SalesReportTabs.jsx'
import { ticketStatusReportColumns } from '../component/column.jsx'
import { TicketStatusReportOverview } from '../component/TicketStatusReportOverview.jsx'
import { TICKET_STATUS_REPORT_COPY } from '../constants/ticketStatusReport.constants'
import useTicketStatusReport from '../hooks/useTicketStatusReport'
import { filterTicketStatusRows } from '../utils/ticketStatusReportUtils'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function TicketStatusReportPage() {
  const { data, error, isLoading, refresh } = useTicketStatusReport()
  const { rows, summary } = data
  const [search, setSearch] = useState('')
  const filteredRows = useMemo(() => filterTicketStatusRows(rows, search), [rows, search])

  return (
    <PageContainer>
      <PageHeader
        icon={Ticket}
        eyebrow="Sales report"
        title={TICKET_STATUS_REPORT_COPY.title}
        description={TICKET_STATUS_REPORT_COPY.subtitle}
        back={<ReportHubBackLink />}
        meta={<PageHeaderMeta icon={Ticket}>{summary.totalTicketsLabel} total tickets</PageHeaderMeta>}
      />

      <SalesReportTabs />
      <TicketStatusReportOverview isLoading={isLoading} summary={summary} />
      <Alert>{error}</Alert>

      <AdminDataTable
        actions={
          <>
            <AdminTableButton className={isLoading ? 'opacity-60' : ''} disabled={isLoading} onClick={refresh}>
              <RefreshCcw size={14} />
              Refresh
            </AdminTableButton>
            <AdminTableButton onClick={() => window.print()}>
              <Printer size={14} />
              Print Report
            </AdminTableButton>
          </>
        }
        columns={ticketStatusReportColumns}
        data={filteredRows}
        emptyMessage="No ticket status data found."
        isLoading={isLoading}
        pagination={{
          currentPage: 1,
          from: filteredRows.length ? 1 : 0,
          lastPage: 1,
          to: filteredRows.length,
          total: filteredRows.length,
        }}
        resultLabel={
          search
            ? `Showing ${filteredRows.length} filtered statuses from ${rows.length} total statuses`
            : `Showing ${filteredRows.length} ticket statuses`
        }
        search={search}
        searchPlaceholder={TICKET_STATUS_REPORT_COPY.searchPlaceholder}
        onSearchChange={setSearch}
      />
    </PageContainer>
  )
}
