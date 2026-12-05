import { Search } from 'lucide-react'
import { clsx } from 'clsx'
import { OutlinedField, outlinedControlClass } from './OutlinedField'

/** Outlined search input with a leading icon. Controlled via value/onChange(value). */
export function SearchField({ label = 'Search', value, onChange, className, type = 'search', ...props }) {
  return (
    <OutlinedField label={label} className={clsx('search-field', className)}>
      <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      <input
        {...props}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={outlinedControlClass}
      />
    </OutlinedField>
  )
}
