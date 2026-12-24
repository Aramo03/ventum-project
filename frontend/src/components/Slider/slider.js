export const DRAG_THRESHOLD_PX = 48
export const DRAG_THRESHOLD_RATIO = 0.2
export const AXIS_LOCK_PX = 8
export const AUTOPLAY_MS = 4000
export const FLOW_CRUISE_PX = 30
export const FLOW_HOVER_PX = 8
export const FLOW_LERP = 1.4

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

/**
 * Signed page delta for a horizontal release.
 * The same 48px / 20% threshold commits each page that was actually entered.
 * Below the threshold the gesture stays a click (0).
 */
export function dragPages(distance, slideWidth) {
  const width = Number(slideWidth) || 0
  if (!dragPassed(distance, width)) return 0
  const moved = Math.abs(Number(distance) || 0)
  if (!(width > 0)) return distance < 0 ? 1 : -1
  const whole = Math.floor(moved / width)
  const remainder = moved - whole * width
  const pages = whole + (dragPassed(remainder, width) ? 1 : 0)
  if (!pages) return 0
  return distance < 0 ? pages : -pages
}

/** How far a free offset must move to sit on the nearest stride. */
export function nearestStrideDelta(offset, stride) {
  if (!(stride > 0) || !Number.isFinite(offset)) return 0
  return Math.round(offset / stride) * stride - offset
}

export function passedAxisLock(dx, dy) {
  return Math.abs(dx) >= AXIS_LOCK_PX || Math.abs(dy) >= AXIS_LOCK_PX
}

export function wrapOffset(offset, cycle) {
  if (!(cycle > 0) || !Number.isFinite(offset) || !Number.isFinite(cycle)) return 0
  return ((offset % cycle) + cycle) % cycle
}

export function flowDt(now, last) {
  if (!(last > 0) || !Number.isFinite(now)) return 0
  return Math.min(Math.max((now - last) / 1000, 0), 0.05)
}

export function approachSpeed(current, target, dt) {
  const from = Number.isFinite(current) ? current : target
  if (!(dt > 0) || !Number.isFinite(target)) return from
  return from + (target - from) * (1 - Math.exp(-FLOW_LERP * dt))
}

export function cycleWidthOf(track) {
  if (!track) return 0
  const halves = track.querySelectorAll(':scope > .vt-slider__half')
  if (halves.length >= 2) {
    const cycle = halves[1].getBoundingClientRect().left - halves[0].getBoundingClientRect().left
    if (Number.isFinite(cycle) && cycle > 0) return cycle
  }
  const sets = Math.max(halves.length, 2)
  const cycle = track.scrollWidth / sets
  return Number.isFinite(cycle) && cycle > 0 ? cycle : 0
}

/** Enough repeated sets that a card leaving one edge is already entering the other. */
export function flowCopyCount(viewportWidth, cycleWidth) {
  const view = Number(viewportWidth) || 0
  const cycle = Number(cycleWidth) || 0
  if (!(view > 0) || !(cycle > 0)) return 3
  return Math.max(3, Math.ceil(view / cycle) + 2)
}

export function shortestDelta(from, to, loop) {
  let delta = to - from
  if (!(loop > 0)) return delta
  if (delta > loop / 2) delta -= loop
  if (delta < -loop / 2) delta += loop
  return delta
}

export function easeStandard(amount) {
  const t = Math.min(1, Math.max(0, amount))
  return t * t * (3 - 2 * t)
}

export function readTokenMs(element, token) {
  if (!element || typeof window === 'undefined') return 0
  const raw = window.getComputedStyle(element).getPropertyValue(token).trim()
  if (raw.endsWith('ms')) return Number.parseFloat(raw) || 0
  if (raw.endsWith('s')) return (Number.parseFloat(raw) || 0) * 1000
  return 0
}

export function flowDot(offset, stride, slideCount, pages) {
  if (!(stride > 0) || pages <= 1 || slideCount < 1) return 0
  const start = Math.round(offset / stride) % slideCount
  const wrapped = start < 0 ? start + slideCount : start
  return Math.min(wrapped, pages - 1)
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
