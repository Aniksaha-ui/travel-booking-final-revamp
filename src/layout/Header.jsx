import { clsx } from 'clsx'
import { CornerDownLeft, LogOut, Menu, Search, TriangleAlert, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthContext } from '../contexts/AuthContext'
import { MenuIcon } from '../features/menu/utils/menuIcons'

const MAX_RESULTS = 8

function getUserIdentity(user) {
  const name = user?.name || user?.full_name || user?.username || user?.email?.split('@')[0] || 'Admin'
  const role =
    (typeof user?.role === 'string' ? user.role : user?.role?.name) ||
    user?.role_name ||
    user?.user_type ||
    'Administrator'

  return {
    name,
    role,
    email: user?.email || '—',
    initial: name.trim().charAt(0).toUpperCase() || 'A',
  }
}

/** Searches the signed-in user's navigation. Ctrl/⌘ + K focuses it. */
function MenuSearch({ entries }) {
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const containerRef = useRef(null)
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    const unique = new Map()
    for (const entry of entries) {
      if (!unique.has(entry.route)) unique.set(entry.route, entry)
    }
    const all = [...unique.values()]
    return (term ? all.filter((entry) => entry.title.toLowerCase().includes(term)) : all).slice(0, MAX_RESULTS)
  }, [entries, query])

  useEffect(() => {
    const handleShortcut = (event) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        inputRef.current?.focus()
        setIsOpen(true)
      }
    }
    const handlePointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false)
    }

    document.addEventListener('keydown', handleShortcut)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('keydown', handleShortcut)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [])

  const go = (entry) => {
    if (!entry) return
    navigate(entry.route)
    setQuery('')
    setIsOpen(false)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setHighlighted((index) => Math.min(index + 1, results.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlighted((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      go(results[highlighted])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      event.currentTarget.blur()
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-sm min-w-0">
      <label className="flex h-10 w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 transition focus-within:border-primary-600 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgb(41_92_171_/_0.12)]">
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder="Search pages..."
          aria-label="Search pages"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls="header-menu-search"
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value)
            setHighlighted(0)
            setIsOpen(true)
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-500"
        />
        <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-400 lg:inline">
          Ctrl K
        </kbd>
      </label>

      {isOpen ? (
        <div
          id="header-menu-search"
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 animate-slide-in-top overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl"
        >
          {results.length ? (
            results.map((entry, index) => (
              <button
                key={entry.route}
                type="button"
                role="option"
                aria-selected={index === highlighted}
                onMouseEnter={() => setHighlighted(index)}
                onClick={() => go(entry)}
                className={clsx(
                  'flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors',
                  index === highlighted ? 'bg-primary-50 text-primary-700' : 'text-slate-700',
                )}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-white text-slate-500 ring-1 ring-slate-200">
                  <MenuIcon name={entry.icon} size={15} />
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">{entry.title}</span>
                {index === highlighted ? <CornerDownLeft className="h-3.5 w-3.5 text-primary-500" /> : null}
              </button>
            ))
          ) : (
            <p className="px-3 py-6 text-center text-sm text-slate-500">No pages match “{query}”.</p>
          )}
        </div>
      ) : null}
    </div>
  )
}

function ProfileMenu({ user, onLogout, isLoggingOut }) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const identity = getUserIdentity(user)

  useEffect(() => {
    if (!open) return undefined
    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false)
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full p-1 pl-1 pr-1 transition-colors hover:bg-slate-50 sm:pr-2"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-700 text-xs font-semibold uppercase text-white shadow-sm ring-2 ring-white">
          {identity.initial}
        </span>
        <span className="hidden max-w-36 text-left sm:block">
          <span className="block truncate text-sm font-semibold text-slate-800">{identity.name}</span>
          <span className="block truncate text-xs text-slate-500">{identity.role}</span>
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-[calc(100vw-2rem)] max-w-80 animate-slide-in-top overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="h-20 bg-gradient-to-br from-primary-100 via-primary-50 to-slate-50" />
          <div className="relative -mt-10 px-6 pb-3 text-center">
            <div className="mb-3 inline-block rounded-full bg-white p-1">
              <div className="grid h-20 w-20 place-items-center rounded-full border-4 border-white bg-slate-700 text-3xl font-bold uppercase text-white shadow-sm">
                {identity.initial}
              </div>
            </div>
            <h3 className="truncate text-lg font-bold text-slate-900">{identity.name}</h3>
            <div className="mt-1 flex flex-col items-center gap-0.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">{identity.role}</span>
              <span className="max-w-full truncate">{identity.email}</span>
            </div>
          </div>
          <div className="border-t border-slate-100 bg-slate-50/50 p-4">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onLogout()
              }}
              disabled={isLoggingOut}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-700 active:scale-[0.98] disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function Header({ onOpenMobileNav, entries }) {
  const { auth, sessionMessage, clearSessionMessage, logout, logoutState } = useAuthContext()

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-5 md:px-6">
      <div className="flex min-w-0 max-w-xl flex-1 items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="-ml-2 shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <MenuSearch entries={entries} />
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {sessionMessage ? (
          <div className="hidden items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 py-1.5 pl-3 pr-1.5 text-xs font-semibold text-amber-800 lg:inline-flex">
            <TriangleAlert className="h-4 w-4 text-amber-600" />
            <span className="max-w-64 truncate">{sessionMessage}</span>
            <button
              type="button"
              onClick={clearSessionMessage}
              className="rounded p-0.5 text-amber-600 hover:bg-amber-100"
              aria-label="Dismiss session message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
        <ProfileMenu user={auth.user} onLogout={() => void logout()} isLoggingOut={logoutState.status === 'loading'} />
      </div>
    </header>
  )
}
