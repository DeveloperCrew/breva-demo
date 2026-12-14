'use client'

import { useEffect } from 'react'
import { SCROLL_LOCK_CLASS } from './components/booking/booking.config'

export default function ScrollGlide() {
  useEffect(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let idleTimer: number | undefined

    function cancelGlide() {
      window.clearTimeout(idleTimer)
    }

    function onWheel(event: WheelEvent) {
      cancelGlide()
      if (reducedMotion.matches || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        root.classList.contains(SCROLL_LOCK_CLASS)) return

      const startY = window.scrollY
      const direction = Math.sign(event.deltaY)
      const distance = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL
        ? Math.min(24, Math.max(8, Math.abs(event.deltaY)))
        : 24

      // Wheel events have no release signal. Wait for native scrolling to settle.
      idleTimer = window.setTimeout(() => {
        if (reducedMotion.matches || root.classList.contains(SCROLL_LOCK_CLASS) ||
          Math.sign(window.scrollY - startY) !== direction) return
        window.scrollBy({ top: direction * distance, behavior: 'smooth' })
      }, 55)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('pointerdown', cancelGlide)
    window.addEventListener('keydown', cancelGlide)
    return () => {
      cancelGlide()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerdown', cancelGlide)
      window.removeEventListener('keydown', cancelGlide)
    }
  }, [])

  return null
}
