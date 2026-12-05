/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react'

const ToastContext = createContext(null)

const toastStyles = {
  error: {
    icon: XCircle,
    accentClassName: 'bg-rose-500',
    iconClassName: 'text-rose-600',
  },
  info: {
    icon: Info,
    accentClassName: 'bg-primary-500',
    iconClassName: 'text-primary-600',
  },
  success: {
    icon: CheckCircle2,
    accentClassName: 'bg-emerald-500',
    iconClassName: 'text-emerald-600',
  },
  warning: {
    icon: TriangleAlert,
    accentClassName: 'bg-amber-500',
    iconClassName: 'text-amber-600',
  },
}

const createToastId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((toastId) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== toastId))
  }, [])

  const notify = useCallback(
    ({ message, title, type = 'info', duration = 4500 }) => {
      const id = createToastId()
      const safeMessage = message || 'Something went wrong. Please try again.'

      setToasts((currentToasts) => [
        ...currentToasts,
        {
          id,
          message: safeMessage,
          title,
          type,
        },
      ])

      if (duration > 0) {
        window.setTimeout(() => dismiss(id), duration)
      }

      return id
    },
    [dismiss],
  )

  const toast = useMemo(
    () => ({
      error: (message, options = {}) => notify({ ...options, message, type: 'error' }),
      info: (message, options = {}) => notify({ ...options, message, type: 'info' }),
      success: (message, options = {}) => notify({ ...options, message, type: 'success' }),
      warning: (message, options = {}) => notify({ ...options, message, type: 'warning' }),
      dismiss,
    }),
    [dismiss, notify],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 top-4 z-[400] flex w-auto flex-col gap-3 sm:left-auto sm:right-5 sm:top-5 sm:w-[380px]"
        aria-live="polite"
      >
        {toasts.map((toastItem) => {
          const style = toastStyles[toastItem.type] ?? toastStyles.info
          const Icon = style.icon

          return (
            <div
              key={toastItem.id}
              className="pointer-events-auto relative flex animate-slide-in-top items-start gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 pl-5 text-slate-800 shadow-xl shadow-slate-900/10"
              role={toastItem.type === 'error' ? 'alert' : 'status'}
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${style.accentClassName}`} aria-hidden="true" />
              <Icon size={19} className={`mt-0.5 shrink-0 ${style.iconClassName}`} />
              <div className="min-w-0 flex-1">
                {toastItem.title ? <p className="text-sm font-semibold text-slate-900">{toastItem.title}</p> : null}
                <p className="break-words text-sm leading-5 text-slate-600">{toastItem.message}</p>
              </div>
              <button
                type="button"
                className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toastItem.id)}
              >
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error('useToast must be used within ToastProvider.')
  }

  return context
}
