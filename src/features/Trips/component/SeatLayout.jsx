import { Armchair } from 'lucide-react'
import { clsx } from 'clsx'

const isSeatAvailable = (seat) => seat.isAvailable === true || Number(seat.is_available) === 1

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-50" /> Available
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded border border-slate-300 bg-slate-200" /> Booked
      </span>
    </div>
  )
}

/** Seat map grouped by seat class; green tiles are free, grey tiles are booked. */
export function SeatLayout({ seats }) {
  const groups = seats.reduce((groupedSeats, seat) => {
    const key = seat.seat_class ?? 'uncategorized'
    groupedSeats[key] = groupedSeats[key] ?? []
    groupedSeats[key].push(seat)
    return groupedSeats
  }, {})

  if (!seats.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500">
        No seat layout is available.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Legend />
      {Object.entries(groups).map(([seatClass, groupSeats]) => {
        const available = groupSeats.filter(isSeatAvailable).length

        return (
          <section key={seatClass} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <header className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
              <h4 className="text-sm font-semibold capitalize text-slate-900">
                {seatClass.replaceAll('_', ' ')} class
              </h4>
              <span className="text-xs font-medium text-slate-500">
                {available} of {groupSeats.length} available
              </span>
            </header>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-2 p-4">
              {groupSeats.map((seat) => {
                const free = isSeatAvailable(seat)

                return (
                  <div
                    key={seat.id ?? `${seat.seat_number}-${seat.seat_type}`}
                    title={`${seat.seat_number} · ${seat.seat_type} · ${free ? 'Available' : 'Booked'}`}
                    className={clsx(
                      'flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-center',
                      free
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-100 text-slate-500',
                    )}
                  >
                    <Armchair className="h-4 w-4" />
                    <strong className="text-sm font-semibold text-slate-900">{seat.seat_number}</strong>
                    <span className="max-w-full truncate text-[10px] font-medium uppercase tracking-wide">
                      {seat.seat_type}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
