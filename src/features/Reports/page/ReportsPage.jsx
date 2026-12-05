import {
  ArrowRight,
  BarChart3,
  BusFront,
  CalendarCheck,
  FolderKanban,
  Gauge,
  Landmark,
  Package,
  Layers3,
  Route,
  Sparkles,
  TrendingUp,
  UsersRound,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  buildFallbackReportMenuItems,
  REPORT_CATALOG_BY_PATH,
  slugifyReportCategory,
} from '../../../constants/reportCatalog'
import { APP_ROUTES } from '../../../constants/routes'
import { useAuthContext } from '../../../contexts/AuthContext'
import { getSupportedRoute } from '../../menu/utils/menuHelpers'
import { PageBackLink, PageContainer, PageHeader, PageHeaderMeta } from '../../../components/ui'

const CATEGORY_ICONS = [
  [/account|financ|balance/i, Landmark],
  [/customer|user/i, UsersRound],
  [/sales|revenue/i, TrendingUp],
  [/booking|ticket/i, CalendarCheck],
  [/vehicle|fleet|seat/i, BusFront],
  [/package/i, Package],
  [/trip|route/i, Route],
  [/performance|occupancy/i, Gauge],
]

const getCategoryIcon = (name = '') => CATEGORY_ICONS.find(([pattern]) => pattern.test(name))?.[1] ?? FolderKanban

function DirectoryCard({ as: Tag, icon: Icon, title, description, cta, ...props }) {
  return (
    <Tag
      {...props}
      className="reports-directory-card group relative block overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md"
    >
      <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-500 to-primary-300 opacity-0 transition group-hover:opacity-100" />
      <div className="flex items-start justify-between gap-4">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-primary-600">
          <Icon className="h-5 w-5" />
        </span>
        <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-primary-600" />
      </div>
      <h2 className="mt-5 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">{description}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600">
        {cta}
        <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
      </span>
    </Tag>
  )
}

const flattenReportItems = (items = []) => {
  const flattenedItems = []

  items.forEach((item) => {
    flattenedItems.push(item)
    flattenedItems.push(...flattenReportItems(item.children ?? []))
    flattenedItems.push(...flattenReportItems(item.reportChildren ?? []))
  })

  return flattenedItems
}

const buildReportCards = (items = []) => {
  const reportsByRoute = new Map()
  const availableItems = [...flattenReportItems(items), ...buildFallbackReportMenuItems()]

  availableItems.forEach((item) => {
    const supportedRoute = getSupportedRoute(item.path)

    if (!supportedRoute || supportedRoute === APP_ROUTES.reports) {
      return
    }

    const catalogItem = REPORT_CATALOG_BY_PATH[supportedRoute]

    if (reportsByRoute.has(supportedRoute)) {
      return
    }

    reportsByRoute.set(supportedRoute, {
      category: catalogItem?.category ?? 'Other Reports',
      description: catalogItem?.description ?? 'Open this report to review its latest data.',
      order: Number(item.order ?? catalogItem?.order ?? 9999),
      path: supportedRoute,
      title: item.title ?? catalogItem?.title ?? 'Untitled Report',
    })
  })

  return [...reportsByRoute.values()].sort((firstItem, secondItem) => firstItem.order - secondItem.order)
}

const buildCategoryCards = (reports = []) => {
  const categories = new Map()

  reports.forEach((report) => {
    const name = report.category ?? 'Other Reports'
    const slug = slugifyReportCategory(name)
    const currentCategory = categories.get(slug)

    if (currentCategory) {
      currentCategory.reports.push(report)
      return
    }

    categories.set(slug, {
      slug,
      name,
      reports: [report],
    })
  })

  return [...categories.values()]
    .map((category) => ({
      ...category,
      description: `Browse ${category.reports.length} ${category.reports.length === 1 ? 'report' : 'reports'} in ${
        category.name
      }.`,
      reports: [...category.reports].sort((firstItem, secondItem) => firstItem.order - secondItem.order),
    }))
    .sort((firstCategory, secondCategory) => firstCategory.reports[0].order - secondCategory.reports[0].order)
}

export default function ReportsPage() {
  const { menu } = useAuthContext()
  const [searchParams, setSearchParams] = useSearchParams()

  const reportCards = useMemo(() => {
    const reportHubItem = [...menu.mainMenuItems, ...menu.bottomMenuItems].find(
      (item) => getSupportedRoute(item.path) === APP_ROUTES.reports,
    )

    return buildReportCards(reportHubItem?.reportChildren ?? [])
  }, [menu.bottomMenuItems, menu.mainMenuItems])

  const categoryCards = useMemo(() => buildCategoryCards(reportCards), [reportCards])

  const selectedCategorySlug = searchParams.get('category') ?? ''
  const selectedCategory = categoryCards.find((category) => category.slug === selectedCategorySlug) ?? null
  const visibleReports = selectedCategory?.reports ?? []

  const handleCategoryOpen = (slug) => setSearchParams({ category: slug })

  return (
    <PageContainer className="reports-hub-page">
      <PageHeader
        icon={selectedCategory ? getCategoryIcon(selectedCategory.name) : BarChart3}
        eyebrow="Insights"
        title={selectedCategory ? selectedCategory.name : 'Reports'}
        description={
          selectedCategory
            ? 'Choose a report to open its preview page.'
            : 'Explore sales, bookings, customers, fleet and finance performance. Open a category to see its reports.'
        }
        back={selectedCategory ? <PageBackLink to={APP_ROUTES.reports}>Back to categories</PageBackLink> : null}
        meta={
          <PageHeaderMeta icon={selectedCategory ? Sparkles : Layers3}>
            {selectedCategory
              ? `${visibleReports.length} ${visibleReports.length === 1 ? 'report' : 'reports'}`
              : `${categoryCards.length} ${categoryCards.length === 1 ? 'category' : 'categories'}`}
          </PageHeaderMeta>
        }
      />

      <section className="reports-directory-grid grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {selectedCategory
          ? visibleReports.map((report) => (
              <DirectoryCard
                key={report.path}
                as={Link}
                to={report.path}
                state={{ reportCategory: selectedCategory.slug }}
                icon={BarChart3}
                title={report.title}
                description={report.description}
                cta="Open report"
              />
            ))
          : categoryCards.map((category) => (
              <DirectoryCard
                key={category.slug}
                as="button"
                type="button"
                onClick={() => handleCategoryOpen(category.slug)}
                icon={getCategoryIcon(category.name)}
                title={category.name}
                description={category.description}
                cta="Open category"
              />
            ))}
      </section>
    </PageContainer>
  )
}
