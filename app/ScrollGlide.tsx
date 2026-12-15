"use client";

import { useEffect } from "react";
import { SCROLL_LOCK_CLASS } from "./components/booking/booking.config";

export default function ScrollGlide() {
  useEffect(() => {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let idleTimer: number | undefined;
    let mouseFrame = 0;
    let mouseTarget = 0;

    function stopMouseAnimation() {
      window.cancelAnimationFrame(mouseFrame);
      mouseFrame = 0;
    }

    function cancelGlide() {
      window.clearTimeout(idleTimer);
    }

    function cancelScrolling() {
      cancelGlide();
      stopMouseAnimation();
    }

    function onWheel(event: WheelEvent) {
      cancelGlide();
      if (!event.defaultPrevented) stopMouseAnimation();
      if (
        reducedMotion.matches ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        root.classList.contains(SCROLL_LOCK_CLASS)
      )
        return;

      const startY = window.scrollY;
      const direction = Math.sign(event.deltaY);
      const distance = Math.min(24, Math.max(8, Math.abs(event.deltaY)));

      // Wheel events have no release signal. Wait for native scrolling to settle.
      idleTimer = window.setTimeout(() => {
        if (
          reducedMotion.matches ||
          root.classList.contains(SCROLL_LOCK_CLASS) ||
          Math.sign(window.scrollY - startY) !== direction
        )
          return;
        window.scrollBy({ top: direction * distance, behavior: "smooth" });
      }, 55);
    }

    function onMouseWheel(event: WheelEvent) {
      const mode = event.deltaMode;
      const delta = event.deltaY;
      const legacyDelta =
        (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY ?? 0;
      // Some drivers report discrete notches as pixel deltas.
      const discrete =
        mode !== WheelEvent.DOM_DELTA_PIXEL ||
        (Math.abs(legacyDelta) >= 120 &&
          legacyDelta % 120 === 0 &&
          Math.abs(delta) >= 40) ||
        (legacyDelta === 0 &&
          (Math.abs(delta) === 100 || Math.abs(delta) === 120));
      if (
        !discrete ||
        reducedMotion.matches ||
        !event.cancelable ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(delta) <= Math.abs(event.deltaX) ||
        root.classList.contains(SCROLL_LOCK_CLASS)
      )
        return;

      for (const element of event.composedPath()) {
        if (element === document.body || element === root) break;
        if (
          element instanceof HTMLElement &&
          element.scrollHeight > element.clientHeight &&
          /auto|scroll/.test(getComputedStyle(element).overflowY)
        )
          return;
      }

      const pixels =
        mode === WheelEvent.DOM_DELTA_LINE
          ? delta * 20
          : mode === WheelEvent.DOM_DELTA_PAGE
            ? delta * root.clientHeight
            : delta;
      event.preventDefault();
      const start = window.scrollY;
      const direction = Math.sign(delta);
      const remaining =
        mouseFrame && Math.sign(mouseTarget - start) === direction
          ? mouseTarget - start
          : 0;
      const step = Math.min(100, Math.abs(pixels));
      mouseTarget = Math.max(
        0,
        Math.min(
          root.scrollHeight - root.clientHeight,
          start + direction * Math.min(400, Math.abs(remaining) + step),
        ),
      );
      if (mouseFrame) return;

      let previousFrame = 0;
      let position = start;
      function animate(now: number) {
        mouseFrame = 0;
        if (reducedMotion.matches || root.classList.contains(SCROLL_LOCK_CLASS))
          return;
        const elapsed = previousFrame ? Math.min(now - previousFrame, 50) : 16;
        previousFrame = now;
        const gap = mouseTarget - position;
        const finished = Math.abs(gap) < 0.5;
        position = finished
          ? mouseTarget
          : position + gap * (1 - Math.exp(-elapsed / 120));
        window.scrollTo({ top: position, behavior: "instant" });
        if (!finished) mouseFrame = window.requestAnimationFrame(animate);
      }
      mouseFrame = window.requestAnimationFrame(animate);
    }

    window.addEventListener("wheel", onMouseWheel, { passive: false });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("pointerdown", cancelScrolling);
    window.addEventListener("keydown", cancelScrolling);
    return () => {
      cancelScrolling();
      window.removeEventListener("wheel", onMouseWheel);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", cancelScrolling);
      window.removeEventListener("keydown", cancelScrolling);
    };
  }, []);

  return null;
}
