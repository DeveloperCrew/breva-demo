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
        event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        root.classList.contains(SCROLL_LOCK_CLASS)) return

      const startY = window.scrollY
      const direction = Math.sign(event.deltaY)
      const distance = Math.min(24, Math.max(8, Math.abs(event.deltaY)))

      // Wheel events have no release signal. Wait for native scrolling to settle.
      idleTimer = window.setTimeout(() => {
        if (reducedMotion.matches || root.classList.contains(SCROLL_LOCK_CLASS) ||
          Math.sign(window.scrollY - startY) !== direction) return
        window.scrollBy({ top: direction * distance, behavior: 'smooth' })
      }, 55)
    }

    function onMouseWheel(event: WheelEvent) {
      const mode = event.deltaMode
      const delta = event.deltaY
      const legacyDelta = (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0
      // Chromium can report wheel notches in pixels. Require both notch signals.
      const discrete = mode !== WheelEvent.DOM_DELTA_PIXEL ||
        (Math.abs(legacyDelta) >= 120 && legacyDelta % 120 === 0 && delta !== 0 && delta % 100 === 0)
      if (!discrete || reducedMotion.matches || !event.cancelable || event.defaultPrevented ||
        event.ctrlKey || event.shiftKey || Math.abs(delta) <= Math.abs(event.deltaX) ||
        root.classList.contains(SCROLL_LOCK_CLASS)) return

      for (const element of event.composedPath()) {
        if (element === document.body || element === root) break
        if (element instanceof HTMLElement && element.scrollHeight > element.clientHeight &&
          /auto|scroll/.test(getComputedStyle(element).overflowY)) return
      }

      const pixels = mode === WheelEvent.DOM_DELTA_LINE ? delta * 20 :
        mode === WheelEvent.DOM_DELTA_PAGE ? delta * root.clientHeight : delta
      event.preventDefault()
      window.scrollBy({ top: pixels + Math.sign(delta) * 20, behavior: 'smooth' })
    }

    window.addEventListener('wheel', onMouseWheel, { passive: false })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('pointerdown', cancelGlide)
    window.addEventListener('keydown', cancelGlide)
    return () => {
      cancelGlide()
      window.removeEventListener('wheel', onMouseWheel)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerdown', cancelGlide)
      window.removeEventListener('keydown', cancelGlide)
    }
  }, [])

  return null
}
