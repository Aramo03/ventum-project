export const DRAG_THRESHOLD_PX = 48
export const DRAG_THRESHOLD_RATIO = 0.2

export function pageCount(count, visible) {
  const shown = Math.max(1, visible)
  return Math.max(1, count - shown + 1)
}

export function dragPassed(distance, slideWidth) {
  const moved = Math.abs(distance)
  return moved >= DRAG_THRESHOLD_PX || moved >= slideWidth * DRAG_THRESHOLD_RATIO
}
