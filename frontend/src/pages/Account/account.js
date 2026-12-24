import { api, setAuthToken } from '../../api/client.js'
import { fetchList } from '../../api/pages.js'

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

export function fetchOrders(signal) {
  return fetchList('/api/orders/', {}, signal)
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
  if (!from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return ''
  return from
}

const errorKeys = {
  email_taken: 'account.emailTaken',
  password_mismatch: 'account.passwordMismatch',
  invalid_password: 'account.invalidPassword',
  google_unavailable: 'account.googleUnavailable',
  google_invalid: 'account.googleInvalid',
  google_email_unverified: 'account.googleEmailUnverified',
  current_password_invalid: 'account.currentPasswordInvalid',
}

export function accountError(error, fallback) {
  const code = error.response?.data?.code
  if (Object.hasOwn(errorKeys, code)) return errorKeys[code]
  return error.response?.status === 401 ? 'account.invalidCredentials' : fallback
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
