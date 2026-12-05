import { ChevronDown, ChevronUp, Inbox } from 'lucide-react'
import { useState } from 'react'
import { clsx } from 'clsx'
import { EmptyState } from './EmptyState'
import { Loader } from './Loader'

const cellValue = (column, row, index) => (column.render ? column.render(row, index) : row[column.key])

/**
 * Compact table for drawers. Desktop shows a bordered table; phones get
 * expandable cards whose heading is the `primary` column.
 *
 * columns: [{ key, label, align?, render?(row, index), primary?, className? }]
 */
export function DrawerTable({
  columns,
  rows,
  getRowKey = (row, index) => row.id ?? index,
  emptyMessage = 'No records found.',
  isLoading = false,
  minWidth = 640,
  footer,
}) {
  const [openKey, setOpenKey] = useState(null)
  const primary = columns.find((column) => column.primary) ?? columns[0]
  const secondary = columns.filter((column) => column !== primary)

  if (isLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center rounded-xl border border-slate-200 bg-white">
        <Loader size="sm" />
      </div>
    )
  }

  if (!rows.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white">
        <EmptyState icon={Inbox} title={emptyMessage} subtitle={null} className="py-10" />
      </div>
    )
  }

  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" style={{ minWidth }}>
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className="h-10 whitespace-nowrap px-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
                    style={{ textAlign: column.align }}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, index) => (
                <tr key={getRowKey(row, index)} className="transition-colors hover:bg-slate-50">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={clsx('px-3 py-2.5 align-middle text-slate-700', column.className)}
                      style={{ textAlign: column.align }}
                    >
                      {cellValue(column, row, index)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {footer ? <tfoot className="border-t border-slate-200 bg-slate-50">{footer}</tfoot> : null}
          </table>
        </div>
      </div>

      <div className="grid gap-2.5 md:hidden">
        {rows.map((row, index) => {
          const key = getRowKey(row, index)
          const isOpen = openKey === key

          return (
            <article key={key} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => setOpenKey(isOpen ? null : key)}
                aria-expanded={isOpen}
                className="flex w-full items-start justify-between gap-3 p-4 text-left"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-primary-700">
                    {primary.label}
                  </p>
                  <div className="mt-1 break-words text-sm font-semibold text-slate-900">
                    {cellValue(primary, row, index)}
                  </div>
                </div>
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
                  {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </span>
              </button>
              {isOpen ? (
                <dl className="grid grid-cols-2 gap-3 border-t border-slate-100 p-4">
                  {secondary.map((column) => (
                    <div key={column.key} className="min-w-0">
                      <dt className="text-[10px] font-bold uppercase tracking-[0.04em] text-slate-400">
                        {column.label}
                      </dt>
                      <dd className="mt-0.5 break-words text-sm text-slate-800">{cellValue(column, row, index)}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </article>
          )
        })}
      </div>
    </>
  )
}
