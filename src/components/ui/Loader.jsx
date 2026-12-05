import { clsx } from 'clsx'

const SIZE_MAP = {
  xs: { container: 'h-5 w-5', strokeWidth: 6 },
  sm: { container: 'h-8 w-8', strokeWidth: 6 },
  md: { container: 'h-14 w-14', strokeWidth: 5 },
  lg: { container: 'h-20 w-20', strokeWidth: 4.5 },
  xl: { container: 'h-28 w-28', strokeWidth: 4 },
}

/** Material circular spinner shared by every loading state. */
export function Loader({ size = 'md', className }) {
  const currentSize = SIZE_MAP[size] ?? SIZE_MAP.md

  return (
    <div
      role="status"
      aria-label="Loading"
      className={clsx('relative inline-flex items-center justify-center', currentSize.container, className)}
    >
      <svg className="spinner-container-rotator h-full w-full" viewBox="0 0 66 66" xmlns="http://www.w3.org/2000/svg">
        <circle
          className="spinner-path"
          fill="none"
          strokeWidth={currentSize.strokeWidth}
          strokeLinecap="round"
          cx="33"
          cy="33"
          r="30"
        />
      </svg>
    </div>
  )
}
