import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { clsx } from 'clsx'

const GAP = 8

function getCoords(rect, position) {
  switch (position) {
    case 'bottom':
      return { top: rect.bottom + GAP, left: rect.left + rect.width / 2, transform: 'translateX(-50%)' }
    case 'left':
      return { top: rect.top + rect.height / 2, left: rect.left - GAP, transform: 'translate(-100%, -50%)' }
    case 'right':
      return { top: rect.top + rect.height / 2, left: rect.right + GAP, transform: 'translateY(-50%)' }
    case 'top':
    default:
      return { top: rect.top - GAP, left: rect.left + rect.width / 2, transform: 'translate(-50%, -100%)' }
  }
}

/** Hover tooltip rendered in a portal so it is never clipped by overflow. */
export function Tooltip({ content, children, position = 'top', className, disabled = false }) {
  const [isVisible, setIsVisible] = useState(false)
  const [coords, setCoords] = useState(null)
  const triggerRef = useRef(null)

  const updatePosition = useCallback(() => {
    const element = triggerRef.current
    if (element) setCoords(getCoords(element.getBoundingClientRect(), position))
  }, [position])

  useLayoutEffect(() => {
    if (isVisible) updatePosition()
  }, [isVisible, updatePosition, content])

  useEffect(() => {
    if (!isVisible) return undefined

    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)

    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [isVisible, updatePosition])

  return (
    <div
      ref={triggerRef}
      className={clsx('relative flex items-center', className)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {!disabled && isVisible && coords
        ? createPortal(
            <div
              className="pointer-events-none fixed z-[300] w-max min-w-[80px] max-w-[250px] animate-fade-in rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center text-[11px] font-semibold text-slate-700 shadow-xl"
              style={coords}
            >
              {content}
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}
