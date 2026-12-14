'use client'

import { useEffect, useRef } from 'react'

export default function CursorDot() {
  const dotRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const dot = dotRef.current
    if (!dot) return

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      dot!.style.transform = `translate3d(${event.clientX - 7}px, ${event.clientY}px, 0) translate(-50%, -50%)`
      dot!.dataset.visible = 'true'
    }

    function hide() {
      delete dot!.dataset.visible
    }

    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return <span ref={dotRef} className="cursor-dot" aria-hidden="true" />
}
