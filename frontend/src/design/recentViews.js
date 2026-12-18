const KEY = 'ventum_recent_views'
const LIMIT = 12
export const RECENT_EVENT = 'ventum-recent'

export function readRecentViews() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw.filter((item) => item && item.sku).slice(0, LIMIT) : []
  } catch {
    return []
  }
}

export function recordProductView(product) {
  if (!product?.sku) return readRecentViews()
  const image = product.image
    || product.images?.[0]?.image
    || product.images?.[0]?.url
    || null
  const next = [
    {
      sku: product.sku,
      store: product.store || 'textile',
      viewedAt: Date.now(),
      name: product.name || product.sku,
      price: product.price || '',
      image,
    },
    ...readRecentViews().filter((item) => item.sku !== product.sku),
  ].slice(0, LIMIT)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new Event(RECENT_EVENT))
  return next
}
