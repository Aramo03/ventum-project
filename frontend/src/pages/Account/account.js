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
