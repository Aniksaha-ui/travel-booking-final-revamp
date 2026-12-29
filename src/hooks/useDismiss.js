import { useEffect } from 'react'

/** Closes an open menu on Escape or on a click outside `ref`. */
export default function useDismiss(ref, isOpen, onClose) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handlePointerDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) onClose()
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose, ref])
}
