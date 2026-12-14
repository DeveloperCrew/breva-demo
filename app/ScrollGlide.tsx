'use client'

import { useEffect } from 'react'
import { SCROLL_LOCK_CLASS } from './components/booking/booking.config'

export default function ScrollGlide() {
  useEffect(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    let idleTimer: number | undefined
    let finishGlide: (() => void) | undefined
    let frame = 0

    function cancelGlide() {
      window.clearTimeout(idleTimer)
      window.cancelAnimationFrame(frame)
      finishGlide = undefined
    }

    function onScroll() {
      if (!finishGlide) return
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(finishGlide, 24)
    }

    function onWheel(event: WheelEvent) {
      cancelGlide()
      if (reducedMotion.matches || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        root.classList.contains(SCROLL_LOCK_CLASS)) return

      const startY = window.scrollY
      const direction = Math.sign(event.deltaY)
      const delta = Math.abs(event.deltaY)
      // Browsers expose deltas, but do not identify the input device.
      const wheel = event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL || (Number.isInteger(delta) && delta >= 50)
      const distance = Math.min(24, Math.max(8, delta))

      // Mouse-wheel scrolling can animate after the final wheel event.
      const glide = () => {
        cancelGlide()
        if (reducedMotion.matches || root.classList.contains(SCROLL_LOCK_CLASS) ||
          Math.sign(window.scrollY - startY) !== direction) return
        if (!wheel) {
          window.scrollBy({ top: direction * distance, behavior: 'smooth' })
          return
        }

        const origin = window.scrollY
        const started = performance.now()
        function animate(now: number) {
          if (reducedMotion.matches || root.classList.contains(SCROLL_LOCK_CLASS)) return
          const progress = Math.min(1, (now - started) / 100)
          window.scrollTo({ top: origin + direction * 24 * (1 - (1 - progress) ** 3), behavior: 'instant' })
          if (progress < 1) frame = window.requestAnimationFrame(animate)
        }
        frame = window.requestAnimationFrame(animate)
      }
      if (wheel) finishGlide = glide
      idleTimer = window.setTimeout(glide, wheel ? 120 : 55)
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
