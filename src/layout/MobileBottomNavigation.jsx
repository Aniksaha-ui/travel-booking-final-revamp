import { clsx } from 'clsx'
import { BarChart3, CalendarCheck, FileText, LayoutDashboard, Menu, ReceiptText, Ticket } from 'lucide-react'
import { createPortal } from 'react-dom'
import { NavLink } from 'react-router-dom'
import { APP_ROUTES } from '../constants/routes'

const CANDIDATES = [
  { to: APP_ROUTES.dashboard, label: 'Home', icon: LayoutDashboard },
  { to: APP_ROUTES.bookings, label: 'Bookings', icon: CalendarCheck },
  { to: APP_ROUTES.tickets, label: 'Tickets', icon: Ticket },
  { to: APP_ROUTES.visaApplications, label: 'Visa', icon: FileText },
  { to: APP_ROUTES.transactions, label: 'Payments', icon: ReceiptText },
  { to: APP_ROUTES.reports, label: 'Reports', icon: BarChart3 },
]

const MAX_ITEMS = 4

/** Thumb-reachable tab bar on phones. Only shows destinations in the user's menu. */
export function MobileBottomNavigation({ hidden = false, onOpenMenu, activeRoute, entries }) {
  const allowed = new Set(entries.map((entry) => entry.route))
  const items = CANDIDATES.filter((item) => allowed.has(item.to)).slice(0, MAX_ITEMS)
  const moreActive = !items.some((item) => item.to === activeRoute)

  if (hidden) return null

  const tabClassName =
    'flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[11px] font-semibold leading-none transition-colors'

  return createPortal(
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] md:hidden print:hidden"
      aria-label="Mobile navigation"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md gap-1 rounded-[1.35rem] border border-slate-200/90 bg-white/95 p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.16)] backdrop-blur-md">
        {items.map(({ to, label, icon: Icon }) => {
          const isActive = to === activeRoute
          return (
            <NavLink
              key={to}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={clsx(
                tabClassName,
                isActive
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700',
              )}
            >
              <Icon className="h-[1.15rem] w-[1.15rem]" />
              <span className="max-w-full truncate">{label}</span>
            </NavLink>
          )
        })}
        <button
          type="button"
          onClick={onOpenMenu}
          className={clsx(
            tabClassName,
            moreActive ? 'bg-primary-50 text-primary-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700',
          )}
        >
          <Menu className="h-[1.15rem] w-[1.15rem]" />
          <span>{items.length ? 'More' : 'Menu'}</span>
        </button>
      </div>
    </nav>,
    document.body,
  )
}
