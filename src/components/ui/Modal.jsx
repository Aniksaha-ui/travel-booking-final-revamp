import { X } from 'lucide-react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'

const SIZE_CLASSES = {
  sm: 'w-full max-w-sm sm:max-w-md',
  md: 'w-full max-w-xl lg:max-w-2xl',
  lg: 'w-full max-w-2xl lg:max-w-3xl',
  xl: 'w-full max-w-3xl lg:max-w-4xl',
  '2xl': 'w-full max-w-4xl lg:max-w-5xl',
  '3xl': 'w-full max-w-5xl lg:max-w-6xl',
  '4xl': 'w-full max-w-6xl',
  '5xl': 'w-full max-w-7xl',
  full: 'w-full max-w-[95vw]',
}

/**
 * Centered dialog with a gradient header, scrollable body and optional footer.
 * `as="form"` turns the panel into a form so footer buttons can submit it.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  eyebrow,
  description,
  headerAction,
  children,
  footer,
  size = 'md',
  as: PanelTag = 'div',
  panelProps,
  bodyClassName,
  closeLabel = 'Close dialog',
}) {
  useEffect(() => {
    if (!isOpen) return undefined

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
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 animate-fade-in bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <PanelTag
        {...panelProps}
        className={clsx(
          'relative flex max-h-[calc(100dvh-1.5rem)] animate-zoom-in flex-col overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-2xl shadow-slate-900/15 sm:max-h-[calc(100dvh-3rem)]',
          SIZE_CLASSES[size] ?? SIZE_CLASSES.md,
          panelProps?.className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-primary-50/70 via-white to-white px-4 py-4 sm:px-6">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-700">{eyebrow}</p>
            ) : null}
            {title ? <h3 className="mt-0.5 break-words text-lg font-bold text-slate-900">{title}</h3> : null}
            {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="rounded-lg border border-transparent p-1.5 text-slate-400 transition-all hover:border-slate-200 hover:bg-white hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className={clsx('min-h-0 flex-1 overflow-y-auto px-4 pb-5 pt-5 sm:px-6 sm:pb-6', bodyClassName)}>
          {children}
        </div>

        {footer ? (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-3 sm:gap-3 sm:px-6 sm:py-4">
            {footer}
          </div>
        ) : null}
      </PanelTag>
    </div>,
    document.body,
  )
}
