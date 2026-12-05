import { TicketBoardCard } from './TicketBoardCard.jsx'

export function TicketBoardColumn({
  activeDragId,
  column,
  disabled,
  onDragEnd,
  onDropTicket,
  onOpenTicket,
  onStartDrag,
  tickets,
}) {
  const handleDrop = async (event) => {
    event.preventDefault()
    await onDropTicket(column.key)
  }

  return (
    <section
      className="flex min-h-[520px] flex-col rounded-lg border border-slate-200 bg-white"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <header className="border-b border-slate-200 px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${column.dotClassName}`} />
              <h3 className="text-sm font-bold text-slate-900">{column.title}</h3>
            </div>
            <p className="mt-2 text-xs leading-5 text-slate-500">{column.description}</p>
          </div>
          <span className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${column.badgeClassName}`}>
            {tickets.length}
          </span>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-4">
        {tickets.length ? (
          tickets.map((ticket) => (
            <TicketBoardCard
              key={ticket.id}
              disabled={disabled}
              isDragging={String(activeDragId) === String(ticket.id)}
              onDragEnd={onDragEnd}
              onOpen={onOpenTicket}
              onStartDrag={onStartDrag}
              ticket={ticket}
            />
          ))
        ) : (
          <div className="flex min-h-[160px] flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-white px-5 py-8 text-center text-sm font-medium text-slate-500">
            Drop a ticket here when its status changes.
          </div>
        )}
      </div>
    </section>
  )
}
