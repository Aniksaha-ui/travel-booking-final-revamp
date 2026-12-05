import { clsx } from 'clsx'

/**
 * Segmented filter buttons. `options` items accept { value, label, count }.
 * Matches the Life Dashboard account-type filters.
 */
export function FilterChips({ options, value, onChange, className, size = 'md', disabled = false }) {
  return (
    <div className={clsx('flex flex-wrap gap-2', className)} role="group">
      {options.map((option) => {
        const isActive = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={clsx(
              'inline-flex items-center gap-1.5 rounded-lg px-3 font-medium transition-colors disabled:opacity-60',
              size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm',
              isActive ? 'bg-primary-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
            )}
          >
            {option.icon ? <option.icon className="h-4 w-4" /> : null}
            {option.label}
            {option.count !== undefined && option.count !== null ? (
              <span
                className={clsx(
                  'rounded-full px-1.5 text-[11px] font-semibold leading-5',
                  isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-500',
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
