export function isCashOrder(order) {
  return String(order?.payment || '').trim().toLowerCase() === 'cash'
}
