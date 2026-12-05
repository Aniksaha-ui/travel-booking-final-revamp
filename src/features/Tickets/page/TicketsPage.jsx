import { LifeBuoy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { TICKET_PAGE_COPY } from '../constants/tickets.constants'
import useTickets from '../hooks/useTickets'
import { filterTicketsBySearch, isPendingApprovalTicket, sortTicketsByNewest } from '../utils/ticketUtils'
import { TicketApprovalTable } from '../component/TicketApprovalTable.jsx'
import { TicketKanbanBoard } from '../component/TicketKanbanBoard.jsx'
import { TicketManagementOverview } from '../component/TicketManagementOverview.jsx'
import { TicketWorkflowDrawer } from '../component/TicketWorkflowDrawer.jsx'
import { TicketWorkspaceToolbar } from '../component/TicketWorkspaceToolbar.jsx'
import { Alert, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

export default function TicketsPage() {
  const [activeView, setActiveView] = useState('queue')
  const [search, setSearch] = useState('')
  const [selectedTicketId, setSelectedTicketId] = useState(null)
  const { approveTicket, declineTicket, error, isLoading, isMutating, moveTicket, tickets } = useTickets()

  const filteredTickets = useMemo(() => filterTicketsBySearch(tickets, search), [search, tickets])
  const pendingTickets = useMemo(
    () => sortTicketsByNewest(filteredTickets.filter(isPendingApprovalTicket)),
    [filteredTickets],
  )
  const boardTickets = useMemo(
    () => sortTicketsByNewest(filteredTickets.filter((ticket) => !isPendingApprovalTicket(ticket))),
    [filteredTickets],
  )
  const selectedTicket = useMemo(
    () => tickets.find((ticket) => String(ticket.id) === String(selectedTicketId)) ?? null,
    [selectedTicketId, tickets],
  )

  const handleApprove = async (ticket) => {
    const wasSuccessful = await approveTicket(ticket)

    if (wasSuccessful) {
      setActiveView('board')
      setSelectedTicketId(null)
    }
  }

  const handleDecline = async (ticket, resolvedRemarks = '') => {
    const wasSuccessful = await declineTicket(ticket, resolvedRemarks)

    if (wasSuccessful) {
      setSelectedTicketId(null)
    }
  }

  const handleMove = async (ticket, workflowKey, resolvedRemarks = '') => {
    const wasSuccessful = await moveTicket(ticket, workflowKey, resolvedRemarks)

    if (wasSuccessful) {
      setSelectedTicketId(null)
    }
  }

  return (
    <PageContainer>
      <PageHeader
        icon={LifeBuoy}
        eyebrow="Operations"
        title={TICKET_PAGE_COPY.title}
        description={TICKET_PAGE_COPY.subtitle}
        meta={<PageHeaderMeta icon={LifeBuoy}>{pendingTickets.length} awaiting approval</PageHeaderMeta>}
      />

      <TicketManagementOverview isLoading={isLoading} tickets={tickets} />

      <Alert>{error}</Alert>

      <TicketWorkspaceToolbar
        activeView={activeView}
        boardCount={boardTickets.length}
        pendingCount={pendingTickets.length}
        search={search}
        setActiveView={setActiveView}
        setSearch={setSearch}
      />

      {activeView === 'queue' ? (
        <TicketApprovalTable
          isLoading={isLoading}
          isMutating={isMutating}
          onApprove={handleApprove}
          onDecline={handleDecline}
          onOpen={(ticket) => setSelectedTicketId(ticket.id)}
          tickets={pendingTickets}
        />
      ) : (
        <TicketKanbanBoard
          isLoading={isLoading}
          isMutating={isMutating}
          onMoveTicket={handleMove}
          onOpenTicket={(ticket) => setSelectedTicketId(ticket.id)}
          tickets={boardTickets}
        />
      )}

      {selectedTicket ? (
        <TicketWorkflowDrawer
          isMutating={isMutating}
          onApprove={handleApprove}
          onClose={() => setSelectedTicketId(null)}
          onDecline={handleDecline}
          onMove={handleMove}
          ticket={selectedTicket}
          key={selectedTicket.id}
        />
      ) : null}
    </PageContainer>
  )
}
