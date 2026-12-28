import { Mail, MessageSquareText, Pencil, Phone, Plus, RefreshCcw, Star, UserRound, Users } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminDataTable, { AdminTableButton } from '../../../components/ui/AdminDataTable'
import { Alert, Button, MetricCard, MetricGrid, PageContainer, PageHeader, PageHeaderMeta, Tooltip } from '../../../components/ui'
import { APP_ROUTES } from '../../../constants/routes'
import useGuides from '../hooks/useGuides'

const guideColumns = [
  {
    id: 'id',
    label: 'SL',
    width: '72px',
    render: (row) => <span className="font-mono text-xs font-semibold text-slate-500">#{row.id}</span>,
  },
  {
    id: 'name',
    label: 'Guide',
    render: (row) => (
      <div className="min-w-0">
        <p className="font-semibold text-slate-900">{row.name || 'Unnamed Guide'}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{row.email || '—'}</span>
        </p>
      </div>
    ),
  },
  {
    id: 'phone',
    label: 'Phone',
    render: (row) => (
      <span className="inline-flex items-center gap-1.5 text-sm text-slate-700">
        <Phone className="h-3.5 w-3.5 text-slate-400" />
        {row.phone || '—'}
      </span>
    ),
  },
  {
    id: 'bio',
    label: 'Bio',
    render: (row) => (
      <p className="max-w-xs truncate text-sm text-slate-600" title={row.bio || ''}>
        {row.bio || '—'}
      </p>
    ),
  },
  {
    id: 'rating',
    label: 'Rating',
    width: '130px',
    render: (row) => {
      const numericRating = Number(row.rating)
      const hasRating = row.rating !== null && row.rating !== undefined && row.rating !== '' && !Number.isNaN(numericRating)

      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
          {hasRating ? numericRating.toFixed(1) : 'No reviews'}
        </span>
      )
    },
  },
]

export default function GuidesPage() {
  const navigate = useNavigate()
  const apiState = useGuides()

  const summary = useMemo(() => {
    const totalOnPage = apiState.items.length
    const withBio = apiState.items.filter((item) => Boolean(String(item.bio ?? '').trim())).length
    const rated = apiState.items
      .map((item) => Number(item.rating))
      .filter((rating) => !Number.isNaN(rating) && rating > 0)
    const averageRating = rated.length ? `${(rated.reduce((sum, val) => sum + val, 0) / rated.length).toFixed(1)} / 5` : '—'

    return {
      averageRating,
      total: apiState.pagination.total || totalOnPage,
      totalOnPage,
      withBio,
    }
  }, [apiState.items, apiState.pagination.total])

  const resultLabel = useMemo(() => {
    if (!apiState.pagination.total && !apiState.items.length) {
      return 'No guides found.'
    }

    const rangeLabel =
      apiState.pagination.from && apiState.pagination.to
        ? `${apiState.pagination.from}-${apiState.pagination.to}`
        : `${apiState.items.length}`

    return `Showing ${rangeLabel} of ${apiState.pagination.total || apiState.items.length} guides`
  }, [apiState.items.length, apiState.pagination.from, apiState.pagination.to, apiState.pagination.total])

  return (
    <PageContainer>
      <PageHeader
        icon={UserRound}
        eyebrow="Operations"
        title="Guide Information"
        description="Manage tour guides, contact profiles, biographies, and service ratings."
        meta={<PageHeaderMeta icon={Users}>{summary.total} guides</PageHeaderMeta>}
        actions={
          <>
            <Button variant="secondary" icon={MessageSquareText} onClick={() => navigate(APP_ROUTES.guideReviews)}>
              Reviews
            </Button>
            <Button icon={Plus} onClick={() => navigate(`${APP_ROUTES.guides}/add`)}>
              Add New Guide
            </Button>
          </>
        }
      />

      <MetricGrid columns={3}>
        <MetricCard
          title="Total Guides"
          value={summary.total}
          icon={Users}
          tone="blue"
          isLoading={apiState.isLoading}
          hint={`${summary.totalOnPage} shown on current page`}
        />
        <MetricCard
          title="Average Rating"
          value={summary.averageRating}
          icon={Star}
          tone="amber"
          isLoading={apiState.isLoading}
          hint="Across rated guides on this page"
        />
        <MetricCard
          title="Complete Profiles"
          value={summary.withBio}
          icon={UserRound}
          tone="emerald"
          isLoading={apiState.isLoading}
          hint="Guides with bio details recorded"
        />
      </MetricGrid>

      <Alert>{apiState.error}</Alert>

      <AdminDataTable
        actions={
          <AdminTableButton
            className={apiState.isLoading ? 'opacity-60' : ''}
            disabled={apiState.isLoading}
            onClick={() => apiState.refresh()}
          >
            <RefreshCcw size={14} />
            Refresh
          </AdminTableButton>
        }
        columns={guideColumns}
        data={apiState.items}
        emptyMessage="No guides found."
        isLoading={apiState.isLoading}
        onPageChange={apiState.setPage}
        onSearchChange={(value) => {
          apiState.setPage(1)
          apiState.setSearch(value)
        }}
        pagination={apiState.pagination}
        renderRowActions={(guide) => (
          <div className="routes-table__actions">
            <Tooltip content="Edit Guide">
              <button
                type="button"
                className="routes-icon-button"
                aria-label={`Edit ${guide.name || `guide ${guide.id}`}`}
                onClick={() => navigate(`${APP_ROUTES.guides}/update/${guide.id}`)}
              >
                <Pencil size={15} />
              </button>
            </Tooltip>
          </div>
        )}
        resultLabel={resultLabel}
        rowActionsWidth="68px"
        search={apiState.search}
        searchPlaceholder="Search by name, email, phone, or bio"
      />
    </PageContainer>
  )
}
