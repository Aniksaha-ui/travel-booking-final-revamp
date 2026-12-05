import { CalendarClock, GripVertical, MessageSquareText, UserRound } from 'lucide-react'
import { TicketStatusBadge } from './TicketStatusBadge.jsx'

export function TicketBoardCard({ disabled, isDragging, onDragEnd, onOpen, onStartDrag, ticket }) {
  return (
    <article
      className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition ${
        isDragging ? 'opacity-50 ring-2 ring-primary-200' : 'hover:border-slate-300 hover:bg-slate-50'
      }`}
      draggable={!disabled}
      onClick={() => onOpen(ticket)}
      onDragEnd={onDragEnd}
      onDragStart={(event) => onStartDrag(event, ticket)}
      role="button"
      tabIndex={0}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase text-primary-600">#{ticket.id}</div>
          <h3 className="mt-1 text-sm font-semibold text-slate-900">{ticket.title}</h3>
        </div>
        <GripVertical size={16} className="mt-0.5 shrink-0 text-slate-500" />
      </div>

      <p className="mt-3 text-sm leading-6 text-slate-600">{ticket.remarks}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <TicketStatusBadge ticket={ticket} />
        <span className="inline-flex items-center rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
          {ticket.ageLabel}
        </span>
      </div>

      <div className="mt-4 grid gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <UserRound size={14} />
          <span className="truncate">{ticket.customerName}</span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarClock size={14} />
          <span>{ticket.createdAtLabel}</span>
        </div>
        {ticket.resolvedRemarks ? (
          <div className="flex items-start gap-2">
            <MessageSquareText size={14} className="mt-0.5 shrink-0" />
            <span className="line-clamp-2">{ticket.resolvedRemarks}</span>
          </div>
        ) : null}
      </div>
    </article>
  )
}
