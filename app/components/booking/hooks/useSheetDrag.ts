import { useRef, type PointerEvent, type RefObject } from 'react'
import { SHEET_DISMISS_DISTANCE, SHEET_MEDIA_QUERY } from '../booking.config'

/** Drag-down-to-dismiss for the mobile bottom sheet. Does nothing on desktop. */
export function useSheetDrag(panel: RefObject<HTMLElement | null>, onDismiss: () => void) {
  const drag = useRef<{ startY: number; distance: number } | null>(null)

  const onPointerDown = (event: PointerEvent) => {
    const target = event.target as Element
    if (!matchMedia(SHEET_MEDIA_QUERY).matches || target.closest('.bk-x')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startY: event.clientY, distance: 0 }
  }

  const onPointerMove = (event: PointerEvent) => {
    const active = drag.current
    if (!active) return
    active.distance = Math.max(0, event.clientY - active.startY)
    panel.current?.style.setProperty('--dy', active.distance + 'px')
    panel.current?.classList.add('dragging')
  }

  const onPointerEnd = () => {
    const active = drag.current
    const element = panel.current
    drag.current = null
    if (!active || !element) return
    element.classList.remove('dragging')
    if (active.distance > SHEET_DISMISS_DISTANCE) onDismiss()
    else element.style.setProperty('--dy', '0px')
  }

  return { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd }
}
