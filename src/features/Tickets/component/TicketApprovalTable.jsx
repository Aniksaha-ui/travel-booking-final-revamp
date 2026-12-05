import { Check, Eye, X } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { DashboardSection, SectionChip } from '../../../components/ui/DashboardSection'
import { Tooltip } from '../../../components/ui/Tooltip'
import { ticketApprovalColumns } from './column.jsx'
import { TicketStatusBadge } from './TicketStatusBadge.jsx'

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[180px] items-center justify-center px-5 py-8 text-center text-sm font-medium text-slate-500">
      {message}
    </div>
  )
}

const COLUMN_WIDTHS = {
  ticket: '130px',
  issue: '30%',
  status: '180px',
  customer: '200px',
  age: '80px',
  action: '270px',
}

export function TicketApprovalTable({ isLoading, isMutating, onApprove, onDecline, onOpen, tickets }) {
  return (
    <DashboardSection
      title="Incoming Issues"
      icon={<Eye size={16} className="text-amber-700" />}
      action={<SectionChip>{tickets.length} waiting</SectionChip>}
      bodyClassName="border-t border-slate-200"
    >
      {isLoading ? (
        <EmptyState message="Loading the issue queue..." />
      ) : tickets.length ? (
        <div className="overflow-x-auto">
          <table className="routes-table min-w-[1040px]">
            <thead>
              <tr>
                {ticketApprovalColumns.map((column) => (
                  <th
                    key={column.key}
                    className={column.key === 'action' ? 'text-right' : undefined}
                    style={{ width: COLUMN_WIDTHS[column.key] }}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td>
                    <div className="text-sm font-bold text-slate-900">#{ticket.id}</div>
                    <div className="mt-1 text-xs text-slate-500">{ticket.createdAtLabel}</div>
                  </td>
                  <td>
                    <div className="font-semibold text-slate-900">{ticket.title}</div>
                    <div className="mt-1 text-sm text-slate-600">{ticket.remarks}</div>
                  </td>
                  <td>
                    <div className="flex flex-col items-start gap-2">
                      <TicketStatusBadge ticket={ticket} />
                      <span className="text-xs font-medium text-slate-500">
                        Resolution {ticket.resolvedStatusLabel}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="font-semibold text-slate-900">{ticket.customerName}</div>
                    <div className="mt-1 text-xs text-slate-500">Updated {ticket.updatedAtLabel}</div>
                  </td>
                  <td className="text-slate-600">{ticket.ageLabel}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
                      <Tooltip content="View details">
                        <button
                          type="button"
                          className="routes-icon-button"
                          aria-label="View ticket details"
                          onClick={() => onOpen(ticket)}
                        >
                          <Eye size={16} />
                        </button>
                      </Tooltip>
                      <Button
                        size="sm"
                        variant="success"
                        icon={Check}
                        disabled={isMutating}
                        onClick={() => onApprove(ticket)}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="danger-outline"
                        icon={X}
                        disabled={isMutating}
                        onClick={() => onDecline(ticket)}
                      >
                        Decline
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState message="No issues are waiting for approval." />
      )}
    </DashboardSection>
  )
}
