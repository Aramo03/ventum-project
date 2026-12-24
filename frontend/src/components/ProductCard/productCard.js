import { api } from '../../api/client.js'
import { notifyCartUpdated } from '../../pages/Cart/cart.js'

export async function addProductToCart(sku) {
  const response = await api.post('/api/cart/items/', { sku, qty: 1 })
  notifyCartUpdated()
  return response
}

export function productPath(sku) {
  return `/product/${encodeURIComponent(sku)}`
}

export function productSizes(product) {
  if (!Array.isArray(product?.sizes)) return []
  return product.sizes.filter((size) => size?.id && size.label?.trim())
}
