'use client'

import { useEffect } from 'react'
import { SCROLL_LOCK_CLASS } from './components/booking/booking.config'

export default function ScrollGlide() {
  useEffect(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let idleTimer: number | undefined
    let finishGlide: (() => void) | undefined

    function cancelGlide() {
      window.clearTimeout(idleTimer)
      finishGlide = undefined
    }

    function onScroll() {
      if (!finishGlide) return
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(finishGlide, 55)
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

      // Mouse-wheel scrolling can animate after the final wheel event.
      finishGlide = () => {
        cancelGlide()
        if (reducedMotion.matches || root.classList.contains(SCROLL_LOCK_CLASS) ||
          Math.sign(window.scrollY - startY) !== direction) return
        window.scrollBy({ top: direction * distance, behavior: 'smooth' })
      }
      idleTimer = window.setTimeout(finishGlide, 120)
    }

    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointerdown', cancelGlide)
    window.addEventListener('keydown', cancelGlide)
    return () => {
      cancelGlide()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', cancelGlide)
      window.removeEventListener('keydown', cancelGlide)
    }
  }, [])

  return null
}
