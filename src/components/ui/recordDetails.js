/** Helpers shared by record drawers. */

export const formatDetailValue = (value) => {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return value
}

/** Pairs items into two-column rows; `fullWidth` items take a row of their own. */
export function groupDetailRows(items = []) {
  const rows = []
  let buffer = []

  for (const item of items.filter(Boolean)) {
    if (item.fullWidth) {
      if (buffer.length) rows.push(buffer)
      rows.push([item])
      buffer = []
      continue
    }
    buffer.push(item)
    if (buffer.length === 2) {
      rows.push(buffer)
      buffer = []
    }
  }
  if (buffer.length) rows.push(buffer)
  return rows
}
