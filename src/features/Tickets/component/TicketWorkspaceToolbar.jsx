import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import useDebouncedValue from '../../../hooks/useDebouncedValue'
import { TICKET_VIEW_OPTIONS } from '../constants/tickets.constants'

export function TicketWorkspaceToolbar({ activeView, boardCount, pendingCount, search, setActiveView, setSearch }) {
  const [searchInput, setSearchInput] = useState(search)
  const debouncedSearch = useDebouncedValue(searchInput)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    if (debouncedSearch !== search) {
      setSearch(debouncedSearch)
    }
  }, [debouncedSearch, search, setSearch])

  return (
    <section className="mb-5 rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            {TICKET_VIEW_OPTIONS.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`inline-flex h-9 items-center rounded-md px-4 text-sm font-semibold transition ${
                  activeView === option.key
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
                onClick={() => setActiveView(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="inline-flex h-8 items-center rounded-full border border-amber-200 bg-amber-50 px-3 text-amber-700">
              {pendingCount} pending issues
            </span>
            <span className="inline-flex h-8 items-center rounded-full border border-primary-200 bg-primary-50 px-3 text-primary-600">
              {boardCount} board tickets
            </span>
          </div>
        </div>

        <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-500 lg:max-w-[320px]">
          <Search size={16} />
          <input
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search ticket, requester, remarks..."
            value={searchInput}
          />
        </label>
      </div>
    </section>
  )
}
