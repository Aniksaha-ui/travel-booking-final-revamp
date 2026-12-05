export const TICKET_PAGE_COPY = {
  subtitle:
    'Review incoming issues, approve actionable tickets, and move accepted work through a controlled resolution board.',
  title: 'Ticket Management',
}

export const TICKET_VIEW_OPTIONS = [
  {
    key: 'queue',
    label: 'Issue Queue',
  },
  {
    key: 'board',
    label: 'Workflow Board',
  },
]

export const TICKET_MAIN_STATUS_LABELS = ['Pending', 'Processing', 'Closed']
export const TICKET_RESOLUTION_STATUS_LABELS = ['Pending', 'Accepted', 'Declined']

export const TICKET_BOARD_COLUMNS = [
  {
    key: 'processing',
    title: 'Processing',
    description: 'Accepted tickets that are actively being handled by the operations team.',
    status: 1,
    resolvedStatus: 1,
    accentClassName: 'border-primary-200 bg-primary-50 text-primary-600',
    badgeClassName: 'bg-primary-50 text-primary-600 border-primary-200',
    dotClassName: 'bg-blue-400',
  },
  {
    key: 'closed',
    title: 'Closed',
    description: 'Resolved tickets that have already completed the delivery cycle.',
    status: 2,
    resolvedStatus: 1,
    accentClassName: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    badgeClassName: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    dotClassName: 'bg-emerald-400',
  },
  {
    key: 'declined',
    title: 'Declined',
    description: 'Issues that were rejected, cancelled, or could not be moved forward.',
    status: 2,
    resolvedStatus: 2,
    accentClassName: 'border-rose-200 bg-rose-50 text-rose-600',
    badgeClassName: 'bg-rose-50 text-rose-600 border-rose-200',
    dotClassName: 'bg-rose-400',
  },
]
