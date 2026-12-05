import { clsx } from 'clsx'
import { ChevronDown, PanelLeftClose, PanelLeftOpen, Plane, RefreshCcw, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Tooltip } from '../components/ui/Tooltip'
import { BRAND } from '../constants/brand'
import { useAuthContext } from '../contexts/AuthContext'
import { getSupportedRoute, hasChildren } from '../features/menu/utils/menuHelpers'
import { MenuIcon } from '../features/menu/utils/menuIcons'

const itemBase = 'flex w-full items-center rounded-lg text-sm font-medium transition-colors'
const itemActive = 'bg-white text-primary-600 shadow-sm ring-1 ring-slate-200'
const itemIdle = 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'

function SidebarItem({ item, level, isCompact, isMobile, activeRoute, expandedIds, onToggle, onRequestExpand }) {
  const route = getSupportedRoute(item.path)
  const children = hasChildren(item) ? item.children : null
  const isExpanded = expandedIds.has(item.id)
  const isActive = route !== null && route === activeRoute
  const icon = <MenuIcon name={item.icon} size={level > 0 ? 16 : 18} />

  if (isCompact) {
    const compactClassName = clsx(
      'flex h-10 w-full items-center justify-center rounded-lg transition-colors',
      isActive ? itemActive : itemIdle,
      isExpanded && !isActive && 'bg-slate-100 text-primary-600',
    )

    return (
      <Tooltip content={item.title} position="right" className="w-full">
        {route && !children ? (
          <NavLink to={route} className={compactClassName} aria-label={item.title}>
            {icon}
          </NavLink>
        ) : (
          <button
            type="button"
            className={compactClassName}
            aria-label={item.title}
            onClick={() => onRequestExpand(item.id)}
            disabled={!children && !route}
          >
            {icon}
          </button>
        )}
      </Tooltip>
    )
  }

  const rowPadding = isMobile ? 'min-h-11 py-2.5' : 'py-2'
  const indent = level > 0 ? { paddingLeft: `${0.75 + Math.min(level, 3) * 0.5}rem` } : undefined

  if (!children) {
    if (!route) {
      return (
        <span
          className={clsx(itemBase, rowPadding, 'cursor-not-allowed gap-3 px-3 text-slate-400')}
          style={indent}
          title="This page is not available yet"
        >
          {icon}
          <span className="truncate">{item.title}</span>
        </span>
      )
    }

    return (
      <NavLink
        to={route}
        className={clsx(itemBase, rowPadding, 'gap-3 px-3', isActive ? itemActive : itemIdle)}
        style={indent}
        aria-current={isActive ? 'page' : undefined}
      >
        {icon}
        <span className="truncate">{item.title}</span>
      </NavLink>
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => onToggle(item.id)}
        aria-expanded={isExpanded}
        className={clsx(
          itemBase,
          rowPadding,
          'justify-between gap-3 px-3',
          isExpanded ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : itemIdle,
        )}
        style={indent}
      >
        <span className="flex min-w-0 items-center gap-3">
          {icon}
          <span className="truncate">{item.title}</span>
        </span>
        <ChevronDown
          className={clsx('h-4 w-4 shrink-0 transition-transform duration-200', isExpanded && 'rotate-180')}
        />
      </button>

      <div
        className={clsx(
          'grid transition-all duration-200 ease-in-out',
          isExpanded ? 'mb-1 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden">
          <div className={clsx('mt-1 space-y-0.5', level === 0 && 'ml-4 border-l border-slate-200 pl-2')}>
            {route ? (
              <NavLink
                to={route}
                className={clsx(itemBase, rowPadding, 'gap-3 px-3', isActive ? itemActive : itemIdle)}
              >
                <span className="truncate">Overview</span>
              </NavLink>
            ) : null}
            {children.map((child) => (
              <SidebarItem
                key={child.id}
                item={child}
                level={level + 1}
                isCompact={false}
                isMobile={isMobile}
                activeRoute={activeRoute}
                expandedIds={expandedIds}
                onToggle={onToggle}
                onRequestExpand={onRequestExpand}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SidebarGroup({ label, items, isCompact, showDivider, ...itemProps }) {
  if (!items.length) return null

  return (
    <div className={clsx(showDivider && isCompact && 'mt-3 border-t border-slate-200 pt-3')}>
      {!isCompact ? (
        <p
          className={clsx(
            'px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400',
            showDivider ? 'pt-5' : 'pt-1',
          )}
        >
          {label}
        </p>
      ) : null}
      <div className="space-y-0.5">
        {items.map((item) => (
          <SidebarItem key={item.id} item={item} level={0} isCompact={isCompact} {...itemProps} />
        ))}
      </div>
    </div>
  )
}

export function Sidebar({ isCollapsed, onToggleCollapse, isMobileOpen, onMobileClose, activeRoute, entries }) {
  const { loadMenu, menu } = useAuthContext()
  const hasMenu = menu.mainMenuItems.length > 0 || menu.bottomMenuItems.length > 0
  // A phone drawer always shows labels; the collapse preference only affects the desktop rail.
  const isCompact = isCollapsed && !isMobileOpen
  const activeAncestors = useMemo(
    () => entries.find((entry) => entry.route === activeRoute)?.ancestors ?? [],
    [activeRoute, entries],
  )
  const [expandedIds, setExpandedIds] = useState(() => new Set(activeAncestors))
  const [openedFor, setOpenedFor] = useState(activeAncestors)

  // Keep the active branch open when navigating, without collapsing branches the user opened.
  if (openedFor !== activeAncestors) {
    setOpenedFor(activeAncestors)
    if (!activeAncestors.every((id) => expandedIds.has(id))) {
      setExpandedIds(new Set([...expandedIds, ...activeAncestors]))
    }
  }

  useEffect(() => {
    if (!isMobileOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleEscape = (event) => {
      if (event.key === 'Escape') onMobileClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isMobileOpen, onMobileClose])

  const toggleExpanded = (id) => {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const requestExpand = (id) => {
    onToggleCollapse()
    setExpandedIds((current) => new Set([...current, id]))
  }

  const handleNavigation = (event) => {
    if (isMobileOpen && event.target.closest('a')) onMobileClose()
  }

  const itemProps = {
    isCompact,
    isMobile: isMobileOpen,
    activeRoute,
    expandedIds,
    onToggle: toggleExpanded,
    onRequestExpand: requestExpand,
  }

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation"
        tabIndex={isMobileOpen ? 0 : -1}
        onClick={onMobileClose}
        className={clsx(
          'fixed inset-0 z-[90] bg-slate-950/35 transition-opacity md:hidden',
          isMobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        className={clsx(
          'sidebar-container fixed left-0 top-0 z-[100] flex h-dvh w-[min(18rem,86vw)] flex-col border-r border-slate-200 bg-slate-50 shadow-2xl transition-all duration-300 ease-in-out md:translate-x-0 md:shadow-none',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          isCollapsed ? 'is-collapsed md:w-20' : 'md:w-64',
        )}
        aria-label="Primary navigation"
      >
        <div
          className={clsx(
            'flex h-16 shrink-0 items-center border-b border-slate-200/70 transition-all duration-300',
            isCompact ? 'justify-center px-4' : 'justify-between px-5',
          )}
        >
          {!isCompact ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-600 text-white shadow-sm">
                <Plane className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-base font-bold leading-tight tracking-tight text-slate-900">
                  {BRAND.name}
                </span>
                <span className="block truncate text-[11px] font-medium text-slate-500">{BRAND.tagline}</span>
              </span>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 md:block"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 md:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className={clsx(
            'min-h-0 flex-1 py-3',
            isCompact ? 'space-y-1 overflow-visible px-3' : 'overflow-y-auto px-3 pb-6',
          )}
          onClick={handleNavigation}
        >
          {menu.status === 'loading' && !hasMenu ? (
            <div className="space-y-2 px-1" aria-label="Loading menu">
              {Array.from({ length: 7 }, (_, index) => (
                <div
                  key={index}
                  className={clsx('h-9 animate-pulse rounded-lg bg-slate-200/70', isCompact ? 'w-10' : 'w-full')}
                />
              ))}
            </div>
          ) : null}

          {menu.status === 'failed' && !hasMenu && !isCompact ? (
            <div className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-4 text-sm text-rose-700">
              <p>{menu.error || 'Unable to load menu items.'}</p>
              <button
                type="button"
                onClick={() => loadMenu({ force: true }).catch(() => {})}
                className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 hover:text-rose-900"
              >
                <RefreshCcw size={14} />
                Retry
              </button>
            </div>
          ) : null}

          {hasMenu ? (
            <>
              <SidebarGroup label="Workspace" items={menu.mainMenuItems} {...itemProps} />
              <SidebarGroup label="More tools" items={menu.bottomMenuItems} showDivider {...itemProps} />
            </>
          ) : null}
        </nav>
      </aside>
    </>
  )
}
