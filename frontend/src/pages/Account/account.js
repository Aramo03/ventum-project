import { api, setAuthToken } from '../../api/client.js'

export async function fetchCurrentUser() {
  const response = await api.get('/api/auth/me/')
  return response.data
}

export async function updateProfile(payload) {
  const response = await api.patch('/api/auth/me/', payload)
  return response.data
}

export async function changePassword(payload) {
  const response = await api.post('/api/auth/password/', payload)
  return response.data
}

export async function fetchOrders() {
  const response = await api.get('/api/orders/')
  return response.data
}

export async function fetchOrderDetails(billNo) {
  const response = await api.get(
    `/api/orders/${encodeURIComponent(billNo)}/`,
  )
  return response.data
}

export async function cancelOrder(billNo) {
  const response = await api.post(
    `/api/orders/${encodeURIComponent(billNo)}/cancel/`,
  )
  return response.data
}

export async function loginWithEmail(email, password) {
  const response = await api.post('/api/auth/token/', { email, password })
  return sessionFromAccess(response.data?.access)
}

export function logout() {
  setAuthToken(null)
}

async function sessionFromAccess(accessToken) {
  if (!accessToken) {
    throw new Error('The auth endpoint did not return an access token.')
  }

  setAuthToken(accessToken)

  try {
    return await fetchCurrentUser()
  } catch (error) {
    setAuthToken(null)
    throw error
  }
}

export async function registerWithEmail(payload) {
  const response = await api.post('/api/auth/register/', payload)
  return sessionFromAccess(response.data?.access)
}

export async function loginWithGoogle(credential) {
  const response = await api.post('/api/auth/google/', { credential })
  return sessionFromAccess(response.data?.access)
}

export function safeReturnPath(from) {
  if (typeof from !== 'string') return ''
  if (!from.startsWith('/') || from.startsWith('//')) return ''
  return from
}

export function formatAccountAmount(amount, currency) {
  const value = Number(amount)
  const safe = Number.isFinite(value) ? Math.round(value) : 0
  return `${safe.toLocaleString('en-US')} ${currency}`
}

function accountLocale(language) {
  if (language === 'am') return 'hy-AM'
  if (language === 'ru') return 'ru-RU'
  return 'en-GB'
}

export function formatOrderDate(value, language) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(accountLocale(language), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatOrderDateTime(value, language) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return new Intl.DateTimeFormat(accountLocale(language), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function orderItemCount(order) {
  if (!Array.isArray(order?.items)) return null
  return order.items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0)
}
