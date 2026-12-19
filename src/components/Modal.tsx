import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { lenis } from '../lib'

type Props = {
  className: string
  label: string
  onClose: () => void
  onKeyDown?: (e: KeyboardEvent) => void
  children: (close: () => void) => ReactNode
}

// Native dialog: keeps focus inside, closes on Esc or a click outside, pauses page scroll.
export default function Modal({ className, label, onClose, onKeyDown, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => ref.current?.close()
  useEffect(() => {
    ref.current?.showModal()
    lenis?.stop()
    return () => lenis?.start()
  }, [])
  return (
    <dialog className={className} ref={ref} aria-label={label} onClose={onClose} onKeyDown={onKeyDown}
      onClick={e => { if (e.target === e.currentTarget) close() }}>
      {children(close)}
    </dialog>
  )
}
