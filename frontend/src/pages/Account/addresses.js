import { api } from '../../api/client'

export function fetchAddresses() {
  return api.get('/api/addresses/').then((response) => (
    Array.isArray(response.data) ? response.data : []
  ))
}

export function createAddress(payload) {
  return api.post('/api/addresses/', payload).then((response) => response.data)
}

export function updateAddress(id, payload) {
  return api.patch(`/api/addresses/${id}/`, payload).then((response) => response.data)
}

export function deleteAddress(id) {
  return api.delete(`/api/addresses/${id}/`)
}
