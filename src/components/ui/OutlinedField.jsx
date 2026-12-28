import { clsx } from 'clsx'

export const outlinedControlClass =
  'h-6 w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:bg-transparent focus:shadow-none'

/**
 * Field whose label sits on the border. Matches the 40px buttons beside it.
 * Pass `error` to show a validation message under the control.
 */
export function OutlinedField({ label, className, wrapperClassName, error, hint, children }) {
  return (
    <div className={clsx('flex min-w-0 flex-col gap-1', wrapperClassName)}>
      <label
        className={clsx(
          'outlined-field relative m-0 flex h-10 min-w-0 items-center gap-2 rounded-md border bg-white px-3 py-0 transition focus-within:shadow-[0_0_0_3px_rgb(41_92_171_/_0.12)] has-[textarea]:h-auto has-[textarea]:items-stretch has-[textarea]:py-2',
          error
            ? 'is-invalid border-rose-400 focus-within:border-rose-500'
            : 'border-slate-300 focus-within:border-primary-600',
          className,
        )}
      >
        <span className="outlined-field__label pointer-events-none absolute left-2 top-0 z-[1] -translate-y-1/2 bg-white px-1 text-xs font-medium leading-none text-slate-600">
          {label}
        </span>
        {children}
      </label>
      {error ? <span className="px-1 text-xs font-medium text-rose-600">{error}</span> : null}
      {!error && hint ? <span className="px-1 text-xs text-slate-500">{hint}</span> : null}
    </div>
  )
}
