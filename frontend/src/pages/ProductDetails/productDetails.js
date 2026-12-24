export function storePath(store) {
  return store === 'baby' ? '/baby' : '/textile'
}

const FLAT_SWATCH = /(?:^|\/)(?:textile-product|baby-product)\.(?:jpe?g|png|webp)(?:$|\?)/i

function isProductPhoto(url) {
  return Boolean(url) && !FLAT_SWATCH.test(String(url))
}

export function galleryImages(product) {
  const rows = Array.isArray(product?.images) ? [...product.images] : []
  rows.sort((left, right) => (left?.order ?? 0) - (right?.order ?? 0))
  const withUrl = rows.filter((image) => image?.url)
  const photos = withUrl.filter((image) => isProductPhoto(image.url))
  const chosen = photos.length ? photos : withUrl
  if (chosen.length) {
    return chosen.map((image) => ({
      url: image.url,
      thumb: image.url,
      alt: image.alt || '',
    }))
  }
  if (product?.image) {
    return [{ url: product.image, thumb: product.image, alt: product.name || '' }]
  }
  return []
}

export async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    // Some embedded browsers expose copy only through a selected text field.
    const active = document.activeElement
    const area = document.createElement('textarea')
    area.value = value
    area.style.cssText = 'position:fixed;inset:0;opacity:0;pointer-events:none'
    const host = active?.closest('dialog') || document.body
    host.appendChild(area)
    try {
      area.select()
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      area.remove()
      active?.focus({ preventScroll: true })
    }
  }
}

export function isSaved(sku) {
  try {
    return localStorage.getItem(`ventum_saved:${sku}`) === '1'
  } catch {
    return false
  }
}
