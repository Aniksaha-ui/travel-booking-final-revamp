const methodStyles = {
  DELETE: 'border-rose-200 bg-rose-50 text-rose-600',
  GET: 'border-primary-200 bg-primary-50 text-primary-600',
  PATCH: 'border-amber-200 bg-amber-50 text-amber-700',
  POST: 'border-emerald-200 bg-emerald-50 text-emerald-600',
  PUT: 'border-cyan-200 bg-cyan-50 text-cyan-600',
}

export const methodBadge = (method) => (
  <span
    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${methodStyles[method] ?? methodStyles.GET}`}
  >
    {method}
  </span>
)

export const dailyReportColumns = [
  { accessor: 'date', id: 'date', label: 'Date', minWidth: '150px' },
  { accessor: 'totalQueries', id: 'totalQueries', label: 'Total Queries', minWidth: '140px' },
  { accessor: 'totalTimeLabel', id: 'totalTime', label: 'Total Time (ms)', minWidth: '150px' },
]

export const routePerformanceColumns = [
  { accessor: 'route', className: 'monitoring-table__path', id: 'route', label: 'Route', minWidth: '280px' },
  { accessor: 'totalQueries', id: 'totalQueries', label: 'Total Queries', minWidth: '140px' },
  { accessor: 'averageTimeLabel', id: 'averageTime', label: 'Avg Time (ms)', minWidth: '140px' },
  {
    id: 'maxTime',
    label: 'Max Time (ms)',
    minWidth: '140px',
    render: (row) => (
      <span className={row.isSlow ? 'font-bold text-rose-600' : 'text-slate-900'}>{row.maxTimeLabel}</span>
    ),
  },
  { accessor: 'lastSeen', id: 'lastSeen', label: 'Last Seen', minWidth: '180px' },
]

export const controllerReportColumns = [
  {
    accessor: 'controller',
    className: 'monitoring-table__path',
    id: 'controller',
    label: 'Controller',
    minWidth: '320px',
  },
  { accessor: 'totalQueries', id: 'totalQueries', label: 'Total Queries', minWidth: '140px' },
  { accessor: 'totalTimeLabel', id: 'totalTime', label: 'Total Time (ms)', minWidth: '150px' },
  { accessor: 'lastSeen', id: 'lastSeen', label: 'Last Seen', minWidth: '180px' },
]

export const userReportColumns = [
  { accessor: 'userId', id: 'userId', label: 'User ID', minWidth: '120px' },
  { accessor: 'totalQueries', id: 'totalQueries', label: 'Total Queries', minWidth: '140px' },
  { accessor: 'totalTimeLabel', id: 'totalTime', label: 'Total Time (ms)', minWidth: '150px' },
  { accessor: 'lastSeen', id: 'lastSeen', label: 'Last Seen', minWidth: '180px' },
]

export const requestHistoryColumns = [
  { id: 'method', label: 'Method', minWidth: '110px', render: (row) => methodBadge(row.method) },
  { accessor: 'route', className: 'monitoring-table__path', id: 'route', label: 'Route', minWidth: '260px' },
  {
    accessor: 'controller',
    className: 'monitoring-table__path',
    id: 'controller',
    label: 'Controller',
    minWidth: '300px',
  },
  { accessor: 'totalQueries', id: 'totalQueries', label: 'Queries', minWidth: '110px' },
  { accessor: 'totalTimeLabel', id: 'time', label: 'Time (ms)', minWidth: '120px' },
  { accessor: 'lastSeen', id: 'lastSeen', label: 'Last Seen', minWidth: '180px' },
]

export const sqlLogColumns = [
  { accessor: 'route', className: 'monitoring-table__path', id: 'route', label: 'Route', minWidth: '220px' },
  { accessor: 'sql', className: 'monitoring-table__sql', id: 'sql', label: 'SQL', minWidth: '420px' },
  {
    id: 'time',
    label: 'Time (ms)',
    minWidth: '120px',
    render: (row) => (
      <span className={row.isSlow ? 'font-bold text-amber-700' : 'text-slate-900'}>{row.timeLabel}</span>
    ),
  },
  { accessor: 'userId', id: 'userId', label: 'User', minWidth: '100px' },
]
