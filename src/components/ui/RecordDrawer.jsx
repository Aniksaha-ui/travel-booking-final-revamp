import { clsx } from 'clsx'
import { Children } from 'react'
import { Badge } from './Badge'
import { Drawer } from './Drawer'
import { EmptyState } from './EmptyState'
import { Loader } from './Loader'
import { formatDetailValue, groupDetailRows } from './recordDetails'

const HERO_TONES = {
  primary: 'bg-primary-50 text-primary-600',
  blue: 'bg-primary-50 text-primary-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  rose: 'bg-rose-50 text-rose-600',
  cyan: 'bg-cyan-50 text-cyan-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-slate-100 text-slate-600',
}

/** Bordered definition list; pair with DetailsRow / DetailsGrid. */
export function DetailsCard({ children, className }) {
  return (
    <dl
      className={clsx(
        'divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm',
        className,
      )}
    >
      {children}
    </dl>
  )
}

/** One row of up to two label/value cells. */
export function DetailsRow({ items }) {
  const isSingle = items.length === 1

  return (
    <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      {items.map(({ label, value, fullWidth, className }) => (
        <div
          key={label}
          className={clsx('min-w-0 px-4 py-3 sm:px-5', (isSingle || fullWidth) && 'sm:col-span-2', className)}
        >
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
          <dd className="mt-1 break-words text-sm font-medium text-slate-800">{formatDetailValue(value)}</dd>
        </div>
      ))}
    </div>
  )
}

/** DetailsCard filled from a flat item list. */
export function DetailsGrid({ items, className }) {
  return (
    <DetailsCard className={className}>
      {groupDetailRows(items).map((row) => (
        <DetailsRow key={row.map((item) => item.label).join('|')} items={row} />
      ))}
    </DetailsCard>
  )
}

/** Titled block inside a drawer body. */
export function DrawerSection({ title, description, icon: Icon, action, children, className }) {
  return (
    <section className={className}>
      {title || action ? (
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            {Icon ? <Icon className="h-4 w-4 shrink-0 text-primary-600" /> : null}
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-slate-900">{title}</h3>
              {description ? <p className="text-sm text-slate-500">{description}</p> : null}
            </div>
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  )
}

/** Summary card at the top of a record drawer: icon, overline, headline value, meta and a stats strip. */
export function DrawerHero({
  icon: Icon,
  tone = 'primary',
  overline,
  value,
  valueClassName,
  meta,
  stats = [],
  cover,
  aside,
}) {
  const visibleStats = stats.filter(Boolean)

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-white shadow-sm">
      {cover}
      <div className="flex flex-wrap items-start gap-4 p-5">
        {Icon ? (
          <span
            className={clsx(
              'grid h-12 w-12 shrink-0 place-items-center rounded-full',
              HERO_TONES[tone] ?? HERO_TONES.primary,
            )}
          >
            <Icon className="h-6 w-6" />
          </span>
        ) : null}
        <div className="min-w-0 flex-1 basis-56">
          {overline ? <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{overline}</p> : null}
          <div
            className={clsx(
              'mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl',
              valueClassName,
            )}
          >
            {value}
          </div>
          {meta ? <div className="mt-1 text-sm text-slate-500">{meta}</div> : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
      {visibleStats.length ? (
        <div
          className={clsx(
            'grid grid-cols-2 gap-px border-t border-slate-100 bg-slate-100',
            visibleStats.length >= 4
              ? 'sm:grid-cols-4'
              : visibleStats.length === 3
                ? 'sm:grid-cols-3'
                : 'sm:grid-cols-2',
          )}
        >
          {visibleStats.map((stat, index) => (
            <div
              key={stat.label}
              className={clsx(
                'min-w-0 bg-white px-4 py-3 sm:px-5',
                visibleStats.length === 3 && index === 2 && 'col-span-2 sm:col-span-1',
              )}
            >
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p
                className={clsx(
                  'mt-0.5 break-words text-sm font-semibold tabular-nums text-slate-800',
                  stat.valueClassName,
                )}
              >
                {formatDetailValue(stat.value)}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  )
}

/**
 * Life Dashboard record drawer: header with badge + record id, optional hero,
 * a "Details" card, extra sections and free-form children.
 */
export function RecordDrawer({
  open,
  onClose,
  title,
  eyebrow,
  subtitle,
  badge,
  recordId,
  headerAction,
  hero,
  detailsTitle = 'Details',
  details = [],
  sections = [],
  children,
  footer,
  width = '4xl',
  isLoading = false,
  loadingText = 'Loading details...',
  error,
}) {
  const badges = Children.toArray(badge)
  const renderedSubtitle =
    badges.length || recordId ? (
      <div className="flex flex-wrap items-center gap-2">
        {badges}
        {recordId !== undefined && recordId !== null && recordId !== '' ? (
          <span className="font-semibold text-slate-500">ID: {recordId}</span>
        ) : null}
        {subtitle ? <span className="text-slate-500">{subtitle}</span> : null}
      </div>
    ) : (
      subtitle
    )

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      eyebrow={eyebrow}
      subtitle={renderedSubtitle}
      headerAction={headerAction}
      footer={footer}
      width={width}
      noPadding
    >
      {isLoading ? (
        <div className="flex min-h-[18rem] flex-col items-center justify-center gap-3 text-slate-500">
          <Loader size="md" />
          <p className="text-sm font-medium">{loadingText}</p>
        </div>
      ) : error ? (
        <div className="p-4 sm:p-6">
          <EmptyState
            title="Unable to load details"
            subtitle={error}
            className="rounded-xl border border-rose-200 bg-rose-50"
          />
        </div>
      ) : (
        <div className="space-y-6 p-4 sm:p-6">
          {hero ? <DrawerHero {...hero} /> : null}
          {details.length ? (
            <DrawerSection title={detailsTitle}>
              <DetailsGrid items={details} />
            </DrawerSection>
          ) : null}
          {sections.filter(Boolean).map((section) => (
            <DrawerSection
              key={section.title}
              title={section.title}
              description={section.description}
              icon={section.icon}
              action={section.action}
            >
              {section.content ?? <DetailsGrid items={section.items ?? []} />}
            </DrawerSection>
          ))}
          {children}
        </div>
      )}
    </Drawer>
  )
}

/** Shorthand for the status badge in a drawer subtitle. */
export function DrawerBadge({ tone = 'primary', children }) {
  return (
    <Badge tone={tone} className="px-2.5 py-1 font-semibold ring-1 ring-inset ring-current/15">
      {children}
    </Badge>
  )
}
