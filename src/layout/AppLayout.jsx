import { clsx } from 'clsx'
import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { BRAND } from '../constants/brand'
import { useAuthContext } from '../contexts/AuthContext'
import { Header } from './Header'
import { MobileBottomNavigation } from './MobileBottomNavigation'
import { flattenMenu, resolveActiveRoute, resolvePageTitle } from './navigation'
import { Sidebar } from './Sidebar'

const SIDEBAR_COLLAPSE_STORAGE_KEY = 'travel-agency-admin-sidebar-collapsed'

function getPersistedSidebarCollapsed() {
  try {
    return JSON.parse(window.localStorage.getItem(SIDEBAR_COLLAPSE_STORAGE_KEY) ?? 'false') === true
  } catch {
    return false
  }
}

/**
 * Authenticated shell: fixed sidebar, sticky header, scrollable content and
 * a bottom tab bar on phones (Life Dashboard layout).
 */
export function AppLayout() {
  const location = useLocation()
  const { menu } = useAuthContext()
  const [isCollapsed, setIsCollapsed] = useState(getPersistedSidebarCollapsed)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const entries = useMemo(
    () => flattenMenu([...menu.mainMenuItems, ...menu.bottomMenuItems]),
    [menu.bottomMenuItems, menu.mainMenuItems],
  )
  const activeRoute = useMemo(() => resolveActiveRoute(location.pathname, entries), [entries, location.pathname])
  const pageTitle = useMemo(() => resolvePageTitle(location.pathname, entries), [entries, location.pathname])

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_COLLAPSE_STORAGE_KEY, JSON.stringify(isCollapsed))
  }, [isCollapsed])

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} · ${BRAND.name}` : BRAND.name
  }, [pageTitle])

  return (
    <div className="h-dvh overflow-hidden bg-white">
      <Sidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={() => setIsCollapsed((value) => !value)}
        isMobileOpen={isMobileNavOpen}
        onMobileClose={() => setIsMobileNavOpen(false)}
        activeRoute={activeRoute}
        entries={entries}
      />
      <div
        className={clsx(
          'app-content flex h-full min-h-0 flex-col overflow-hidden transition-[padding] duration-300 ease-in-out',
          isCollapsed ? 'md:pl-20' : 'md:pl-64',
        )}
      >
        <Header onOpenMobileNav={() => setIsMobileNavOpen(true)} entries={entries} />
        <main
          id="main-content"
          className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain bg-slate-50 p-4 pb-28 sm:p-5 md:p-6 md:pb-6"
        >
          <Outlet />
        </main>
      </div>
      <MobileBottomNavigation
        hidden={isMobileNavOpen}
        onOpenMenu={() => setIsMobileNavOpen(true)}
        activeRoute={activeRoute}
        entries={entries}
      />
    </div>
  )
}
