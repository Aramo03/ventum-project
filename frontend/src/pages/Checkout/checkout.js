import { api } from '../../api/client'

export const SUCCESS_PATH = '/checkout/success'
export const FAIL_PATH = '/checkout/fail'

export function billFromSearch(search) {
  const value = new URLSearchParams(search).get('bill')
  if (value == null) return ''
  return String(value).trim()
}

export async function fetchOrderByBill(bill) {
  const response = await api.get(`/api/orders/${encodeURIComponent(bill)}/`)
  return response.data
}

export function isPaidStatus(status) {
  return status === 'paid'
}

/**
 * Paid copy is returned only when the order status is exactly `paid`.
 * Query flags like success=1 never unlock that wording.
 */
export function checkoutStatusMessage({
  bill,
  loading,
  loadError,
  order,
  t,
  variant,
}) {
  if (!bill) {
    return variant === 'fail' ? t('checkout.failNeutral') : t('checkout.neutral')
  }
  if (loading) return t('common.loading')
  if (loadError || (order && order.bill_no !== bill)) return t('checkout.lookupFailed')
  if (isPaidStatus(order?.status)) return t('checkout.paid')
  if (order?.status === 'cancelled') return t('account.orderCancelled')
  if (order) return t('checkout.notPaidYet')
  return variant === 'fail' ? t('checkout.failNeutral') : t('checkout.neutral')
}
