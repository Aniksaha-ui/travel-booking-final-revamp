import { clsx } from 'clsx'
import { Loader } from './Loader'

/** Centered page-level loader used while lazy routes and data resolve. */
export function PageLoadingState({ message, className }) {
  return (
    <div className={clsx('grid min-h-[calc(100dvh-9rem)] w-full place-items-center md:min-h-72', className)}>
      <div className="flex flex-col items-center gap-4 text-center">
        <Loader size="lg" />
        {message ? <p className="text-sm font-medium text-slate-500">{message}</p> : null}
      </div>
    </div>
  )
}
