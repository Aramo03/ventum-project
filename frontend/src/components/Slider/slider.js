export const DRAG_THRESHOLD_PX = 48
export const DRAG_THRESHOLD_RATIO = 0.2
export const AXIS_LOCK_PX = 8
export const AUTOPLAY_MS = 4000

/** Windows of `visible` slides. Four slides at visible 4 are one page. */
export function pageCount(count, visible) {
  const shown = Math.max(1, visible)
  const slides = Math.max(0, count)
  return Math.max(1, slides - shown + 1)
}

export function dragPassed(distance, slideWidth) {
  const moved = Math.abs(distance)
  const width = Number(slideWidth) || 0
  if (moved === 0) return false
  return moved >= DRAG_THRESHOLD_PX || (width > 0 && moved >= width * DRAG_THRESHOLD_RATIO)
}

export function passedAxisLock(dx, dy) {
  return Math.abs(dx) >= AXIS_LOCK_PX || Math.abs(dy) >= AXIS_LOCK_PX
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
