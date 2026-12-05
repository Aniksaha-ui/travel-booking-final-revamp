import { X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'

const WIDTH_CLASSES = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  full: 'max-w-[90vw]',
}

/**
 * Right-hand side panel for record details and drill-down reports.
 * `footer` renders a sticky action bar; `className` is applied to the panel.
 */
export function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  subtitle,
  children,
  width = 'lg',
  headerAction,
  footer,
  noPadding = false,
  contentClassName,
  className,
  ariaLabel,
}) {
  useEffect(() => {
    if (!open) return undefined

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    const previousOverflow = document.body.style.overflow

    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="drawer-container fixed inset-0 z-[150] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? (typeof title === 'string' ? title : undefined)}
    >
      <div
        className="drawer-backdrop fixed inset-0 animate-fade-in bg-slate-900/20 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={clsx(
          'drawer-panel relative flex h-full w-full animate-slide-in-right flex-col bg-white shadow-2xl',
          WIDTH_CLASSES[width] ?? WIDTH_CLASSES.lg,
          className,
        )}
      >
        <div className="drawer-header z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-4 py-4 sm:px-6">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-700">{eyebrow}</p>
            ) : null}
            {title ? <h2 className="mt-0.5 break-words text-lg font-semibold text-slate-900">{title}</h2> : null}
            {subtitle ? <div className="mt-1 text-sm text-slate-500">{subtitle}</div> : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          className={clsx(
            'drawer-body min-h-0 flex-1',
            contentClassName ?? 'overflow-y-auto',
            !noPadding && 'p-4 sm:p-6',
          )}
        >
          {children}
        </div>

        {footer ? (
          <div className="drawer-footer flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
