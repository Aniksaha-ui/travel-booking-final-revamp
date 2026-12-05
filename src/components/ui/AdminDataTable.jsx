import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Columns3, Inbox } from 'lucide-react'
import { clsx } from 'clsx'
import useDebouncedValue from '../../hooks/useDebouncedValue'
import { EmptyState } from './EmptyState'
import { Loader } from './Loader'
import { SearchField } from './SearchField'

const getDefaultVisibleColumnIds = (columns) =>
  columns.filter((column) => column.defaultHidden !== true).map((column) => column.id)

const getColumnMobileLabel = (column) => {
  if (typeof column.mobileLabel === 'string' && column.mobileLabel.trim()) {
    return column.mobileLabel
  }

  if (typeof column.label === 'string' || typeof column.label === 'number') {
    return String(column.label)
  }

  if (typeof column.id === 'string' && column.id.trim()) {
    return column.id.replace(/[_-]+/g, ' ')
  }

  return 'Value'
}

const isSerialLikeColumn = (column) => {
  const id = String(column?.id ?? '')
    .trim()
    .toLowerCase()
  const label = String(column?.label ?? '')
    .trim()
    .toLowerCase()

  return id === 'serial' || id === 'sl' || label === 'serial' || label === 'sl' || label === '#'
}

const renderCell = (column, row, index) =>
  column.render ? column.render(row, index) : row[column.accessor ?? column.id]

const toPixels = (width) => {
  if (typeof width === 'number') return width
  const match = /^(\d+(?:\.\d+)?)px$/.exec(String(width ?? '').trim())
  return match ? Number(match[1]) : null
}

const getPaginationItems = (currentPage = 1, lastPage = 1) => {
  if (lastPage <= 1) {
    return [1]
  }

  const pages = new Set([1, lastPage, currentPage, currentPage - 1, currentPage + 1])

  if (currentPage <= 3) {
    pages.add(2)
    pages.add(3)
  }

  if (currentPage >= lastPage - 2) {
    pages.add(lastPage - 1)
    pages.add(lastPage - 2)
  }

  const orderedPages = [...pages]
    .filter((page) => page >= 1 && page <= lastPage)
    .sort((firstPage, secondPage) => firstPage - secondPage)

  return orderedPages.reduce((items, page, index) => {
    const previousPage = orderedPages[index - 1]

    if (previousPage && page - previousPage > 1) {
      items.push(`ellipsis-${previousPage}-${page}`)
    }

    items.push(page)
    return items
  }, [])
}

function ColumnsDropdown({ columns, visibleColumnIds, onToggleColumn, onResetColumns }) {
  return (
    <div className="routes-columns-menu animate-slide-in-top">
      <div className="routes-columns-menu__header">
        <span>Toggle columns</span>
        <button type="button" onClick={onResetColumns}>
          Reset
        </button>
      </div>
      <div className="routes-columns-menu__body">
        {columns.map((column) => (
          <label key={column.id} className="routes-columns-menu__option">
            <input
              type="checkbox"
              checked={visibleColumnIds.includes(column.id)}
              onChange={() => onToggleColumn(column.id)}
            />
            <span>{column.label}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

/** Toolbar button that matches the 40px outlined fields. */
export function AdminTableButton({ children, count, variant = 'default', className = '', ...props }) {
  return (
    <button
      type="button"
      className={clsx('routes-control', variant === 'blue' && 'routes-control--blue', className)}
      {...props}
    >
      {children}
      {count ? <span className="routes-control__count">{count}</span> : null}
    </button>
  )
}

export function AdminTableSelectButton({ children }) {
  return (
    <AdminTableButton>
      {children}
      <ChevronDown size={14} />
    </AdminTableButton>
  )
}

/**
 * Server-driven data table: debounced search, column visibility, numbered
 * pagination, and an expandable card list on phones.
 *
 * Columns: { id, label, accessor?, render?(row, index), width?, align?, className?,
 *            defaultHidden?, mobileLabel? }
 */
export default function AdminDataTable({
  actions,
  columns,
  data,
  emptyMessage = 'No data found',
  emptyDescription = 'Try adjusting your search or filters.',
  filters,
  getRowKey = (row) => row.id,
  isLoading = false,
  onPageChange,
  onRowClick,
  onSearchChange,
  pagination,
  renderRowActions,
  resultLabel,
  rowActionsWidth = '88px',
  search,
  searchPlaceholder = 'Search',
  hideSearch = false,
  className,
}) {
  const columnsMenuRef = useRef(null)
  const defaultVisibleColumnIds = useMemo(() => getDefaultVisibleColumnIds(columns), [columns])
  const [visibleColumnIds, setVisibleColumnIds] = useState(defaultVisibleColumnIds)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [expandedRowKeys, setExpandedRowKeys] = useState({})
  const [searchInput, setSearchInput] = useState(search ?? '')
  const [syncedSearch, setSyncedSearch] = useState(search)
  const [expansionScope, setExpansionScope] = useState({ data, page: pagination?.currentPage })

  // Reset derived UI state when the inputs change (React's "adjust state while rendering" pattern).
  if (syncedSearch !== search) {
    setSyncedSearch(search)
    setSearchInput(search ?? '')
  }
  if (expansionScope.data !== data || expansionScope.page !== pagination?.currentPage) {
    setExpansionScope({ data, page: pagination?.currentPage })
    setExpandedRowKeys({})
  }
  const debouncedSearch = useDebouncedValue(searchInput)
  const visibleColumns = useMemo(
    () => columns.filter((column) => visibleColumnIds.includes(column.id)),
    [columns, visibleColumnIds],
  )
  const mobileSummaryColumn = useMemo(
    () => visibleColumns.find((column) => !isSerialLikeColumn(column)) ?? visibleColumns[0] ?? null,
    [visibleColumns],
  )
  const mobileDetailColumns = useMemo(
    () => visibleColumns.filter((column) => column.id !== mobileSummaryColumn?.id && !isSerialLikeColumn(column)),
    [mobileSummaryColumn, visibleColumns],
  )
  // When every width is in px, scale columns proportionally to the card and
  // only scroll horizontally once the table would be squeezed below ~75%.
  const tableSizing = useMemo(() => {
    const widths = visibleColumns.map((column) => toPixels(column.width))
    const actionsWidth = renderRowActions ? (toPixels(rowActionsWidth) ?? 88) : 0
    if (widths.some((width) => width === null)) return null
    const total = widths.reduce((sum, width) => sum + width, actionsWidth)
    const toPercent = (width) => `${((width / total) * 100).toFixed(2)}%`
    return {
      minWidth: Math.round(total * 0.75),
      columnWidths: Object.fromEntries(visibleColumns.map((column, index) => [column.id, toPercent(widths[index])])),
      actionsWidth: toPercent(actionsWidth),
    }
  }, [renderRowActions, rowActionsWidth, visibleColumns])
  const currentPage = pagination?.currentPage ?? 1
  const lastPage = pagination?.lastPage ?? 1
  const paginationItems = useMemo(() => getPaginationItems(currentPage, lastPage), [currentPage, lastPage])
  const columnCount = visibleColumns.length + (renderRowActions ? 1 : 0)
  const showSearch = !hideSearch && typeof onSearchChange === 'function'

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (columnsMenuRef.current && !columnsMenuRef.current.contains(event.target)) {
        setColumnsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)

    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  useEffect(() => {
    if (debouncedSearch !== (search ?? '')) {
      onSearchChange?.(debouncedSearch)
    }
  }, [debouncedSearch, onSearchChange, search])

  const toggleColumn = (columnId) => {
    setVisibleColumnIds((currentColumnIds) => {
      if (currentColumnIds.includes(columnId)) {
        if (currentColumnIds.length === 1) {
          return currentColumnIds
        }

        return currentColumnIds.filter((currentColumnId) => currentColumnId !== columnId)
      }

      return columns
        .map((column) => column.id)
        .filter((defaultColumnId) => defaultColumnId === columnId || currentColumnIds.includes(defaultColumnId))
    })
  }

  const toggleRowExpansion = (rowKey) => {
    setExpandedRowKeys((currentRows) => ({
      ...currentRows,
      [rowKey]: !currentRows[rowKey],
    }))
  }

  const emptyState = <EmptyState icon={Inbox} title={emptyMessage} subtitle={emptyDescription} className="py-10" />

  return (
    <div className={clsx('min-w-0 space-y-4', className)}>
      <div className="app-filter-panel rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4">
        <div className="data-table-toolbar flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            {showSearch ? (
              <SearchField
                value={searchInput}
                onChange={setSearchInput}
                placeholder={searchPlaceholder}
                className="w-full sm:w-72"
              />
            ) : null}
            {filters}
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {actions}
            <div className="routes-columns" ref={columnsMenuRef}>
              <AdminTableButton onClick={() => setColumnsOpen((open) => !open)} aria-expanded={columnsOpen}>
                <Columns3 size={16} />
                Columns
                <span className="routes-control__count">{visibleColumnIds.length}</span>
              </AdminTableButton>
              {columnsOpen ? (
                <ColumnsDropdown
                  columns={columns}
                  visibleColumnIds={visibleColumnIds}
                  onToggleColumn={toggleColumn}
                  onResetColumns={() => setVisibleColumnIds(defaultVisibleColumnIds)}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm max-md:border-0 max-md:bg-transparent max-md:shadow-none">
        <div className="grid gap-3 md:hidden">
          {isLoading ? (
            <div className="flex min-h-40 items-center justify-center rounded-xl border border-slate-200 bg-white">
              <Loader size="sm" />
            </div>
          ) : data.length ? (
            data.map((row, rowIndex) => {
              const rowKey = getRowKey(row)
              const isExpanded = expandedRowKeys[rowKey] === true

              return (
                <article key={rowKey} className="routes-mobile-card">
                  <button
                    type="button"
                    className="routes-mobile-card__button"
                    onClick={() => toggleRowExpansion(rowKey)}
                    aria-expanded={isExpanded}
                  >
                    <div className="routes-mobile-card__summary">
                      {mobileSummaryColumn ? (
                        <div className="routes-mobile-card__summary-main">
                          <span className="routes-mobile-card__label">{getColumnMobileLabel(mobileSummaryColumn)}</span>
                          <div className="routes-mobile-card__value">
                            {renderCell(mobileSummaryColumn, row, rowIndex)}
                          </div>
                        </div>
                      ) : null}
                    </div>
                    <span className="routes-mobile-card__toggle">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </button>

                  {isExpanded ? (
                    <div className="routes-mobile-card__details">
                      {mobileDetailColumns.map((column) => (
                        <div key={column.id} className="routes-mobile-card__detail-row">
                          <span className="routes-mobile-card__label">{getColumnMobileLabel(column)}</span>
                          <div className="routes-mobile-card__detail-value">{renderCell(column, row, rowIndex)}</div>
                        </div>
                      ))}
                      {renderRowActions ? (
                        <div className="routes-mobile-card__detail-row routes-mobile-card__detail-row--full border-t border-slate-100 pt-3">
                          <div className="routes-mobile-card__actions">{renderRowActions(row)}</div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              )
            })
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white">{emptyState}</div>
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table
            className={clsx('w-full text-left text-sm', tableSizing && 'table-fixed')}
            style={tableSizing ? { minWidth: tableSizing.minWidth } : undefined}
          >
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                {visibleColumns.map((column) => (
                  <th
                    key={column.id}
                    scope="col"
                    className="h-10 px-3 py-2 text-xs font-semibold uppercase leading-tight tracking-wider break-words text-slate-500"
                    style={{ width: tableSizing?.columnWidths[column.id] ?? column.width, textAlign: column.align }}
                  >
                    {column.label}
                  </th>
                ))}
                {renderRowActions ? (
                  <th
                    scope="col"
                    className="h-10 px-3 py-2 text-right text-xs font-semibold uppercase leading-tight tracking-wider text-slate-500"
                    style={{ width: tableSizing?.actionsWidth ?? rowActionsWidth }}
                  >
                    Actions
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={columnCount} className="h-40 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-slate-500">
                      <Loader size="sm" />
                      <span className="text-sm font-medium">Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : data.length ? (
                data.map((row, rowIndex) => (
                  <tr
                    key={getRowKey(row)}
                    className={clsx('transition-colors hover:bg-slate-50', onRowClick && 'cursor-pointer')}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {visibleColumns.map((column) => (
                      <td
                        key={column.id}
                        className={clsx('break-words px-3 py-2.5 align-middle text-slate-700', column.className)}
                        style={{ textAlign: column.align }}
                      >
                        {renderCell(column, row, rowIndex)}
                      </td>
                    ))}
                    {renderRowActions ? (
                      <td className="px-3 py-2.5 align-middle">
                        <div className="flex flex-nowrap items-center justify-end gap-1 whitespace-nowrap">
                          {renderRowActions(row)}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columnCount}>{emptyState}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="data-table-pagination flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="min-w-0 text-sm text-slate-500">
          {resultLabel ?? `Showing ${data.length} ${data.length === 1 ? 'result' : 'results'}`}
        </p>
        <nav className="routes-pagination justify-between sm:justify-end" aria-label="Pagination">
          <button
            type="button"
            disabled={isLoading || !pagination || currentPage <= 1}
            onClick={() => onPageChange?.(currentPage - 1)}
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Previous</span>
          </button>
          <div className="routes-pagination__pages">
            {paginationItems.map((item) =>
              typeof item === 'string' ? (
                <span key={item} className="routes-pagination__ellipsis">
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  className={item === currentPage ? 'is-active' : ''}
                  aria-current={item === currentPage ? 'page' : undefined}
                  disabled={isLoading || item === currentPage}
                  onClick={() => onPageChange?.(item)}
                >
                  {item}
                </button>
              ),
            )}
          </div>
          <button
            type="button"
            disabled={isLoading || !pagination || currentPage >= lastPage}
            onClick={() => onPageChange?.(currentPage + 1)}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      </div>
    </div>
  )
}
