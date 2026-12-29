import { clsx } from 'clsx'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { Bell, CreditCard, FileText, LifeBuoy, Package, ReceiptText, RotateCcw, Star } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../../components/ui/EmptyState'
import { APP_ROUTES } from '../../../constants/routes'
import useDismiss from '../../../hooks/useDismiss'
import useNotifications from '../hooks/useNotifications'

dayjs.extend(relativeTime)

/** Icon and page per notification type (NotificationType in the API). */
const TYPES = {
  guide_cost: { icon: ReceiptText, path: () => APP_ROUTES.packagePerformance },
  package: { icon: Package, path: () => APP_ROUTES.guidePackages },
  refund: { icon: RotateCcw, path: () => APP_ROUTES.refunds },
  review: { icon: Star, path: (packageId) => `/guide/my-feedback/${packageId ?? 'visa'}` },
  ticket: { icon: LifeBuoy, path: () => APP_ROUTES.tickets },
  transaction: { icon: CreditCard, path: () => APP_ROUTES.transactions },
  visa: { icon: FileText, path: (applicationId) => `${APP_ROUTES.visaApplications}/${applicationId}` },
}
const DEFAULT_TYPE = { icon: Bell, path: () => APP_ROUTES.dashboard }

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const { error, hasMore, isLoading, items, load, markRead, unreadCount } = useNotifications(isOpen)
  const close = useCallback(() => setIsOpen(false), [])
  useDismiss(containerRef, isOpen, close)

  const toggle = () => {
    if (!isOpen) void load()
    setIsOpen(!isOpen)
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        className="relative grid h-10 w-10 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100"
      >
        <Bell className="h-5 w-5" />
        {unreadCount ? (
          <span className="absolute right-0.5 top-0.5 min-w-4 rounded-full bg-rose-600 px-1 text-center text-[10px] font-bold leading-4 text-white ring-2 ring-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <section
          aria-label="Notifications"
          className="fixed inset-x-4 top-[4.5rem] z-40 flex max-h-[min(32rem,calc(100dvh-10rem))] animate-slide-in-top flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
            {unreadCount && items.length ? (
              <button
                type="button"
                onClick={() => void markRead({ up_to: items[0].id })}
                className="text-xs font-semibold text-primary-600 hover:text-primary-700"
              >
                Mark all as read
              </button>
            ) : null}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
            {error ? (
              <p role="alert" className="px-4 py-3 text-sm text-rose-600">
                {error}
              </p>
            ) : null}

            {items.map((item) => {
              const { icon: Icon, path } = TYPES[item.type] ?? DEFAULT_TYPE

              return (
                <Link
                  key={item.id}
                  to={path(item.reference_id)}
                  onClick={() => {
                    close()
                    if (!item.is_read) void markRead({ id: item.id })
                  }}
                  className={clsx(
                    'flex gap-3 border-b border-slate-100 px-4 py-3 transition-colors last:border-b-0 hover:bg-slate-50',
                    !item.is_read && 'bg-primary-50/50',
                  )}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-primary-600 ring-1 ring-slate-200">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                    <span className="mt-0.5 block break-words text-xs leading-5 text-slate-600">{item.content}</span>
                    <time dateTime={item.sent_at} className="mt-1 block text-[11px] text-slate-500">
                      {dayjs(item.sent_at).fromNow()}
                    </time>
                  </span>
                  {item.is_read ? null : (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600">
                      <span className="sr-only">Unread</span>
                    </span>
                  )}
                </Link>
              )
            })}

            {!items.length && !error ? (
              <EmptyState
                icon={Bell}
                title={isLoading ? 'Loading notifications...' : 'No notifications'}
                subtitle={isLoading ? '' : 'Notifications from the last 30 days show here.'}
              />
            ) : null}

            {hasMore ? (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void load(items.at(-1).id)}
                className="w-full border-t border-slate-100 px-4 py-3 text-xs font-semibold text-primary-600 hover:bg-slate-50 disabled:opacity-60"
              >
                {isLoading ? 'Loading...' : 'Show older'}
              </button>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  )
}
