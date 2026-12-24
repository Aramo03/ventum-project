import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

const STORAGE_KEY = 'ventum_shop'
const PRODUCT_SHOP_EVENT = 'ventum-product-shop'

export function rememberProductShop(shop) {
  if (shop !== 'baby' && shop !== 'textile') return
  writeStoredShop(shop)
  window.dispatchEvent(new CustomEvent(PRODUCT_SHOP_EVENT, { detail: shop }))
}

function readStoredShop() {
  try {
    const value = sessionStorage.getItem(STORAGE_KEY)
    return value === 'textile' || value === 'baby' ? value : null
  } catch {
    return null
  }
}

function writeStoredShop(shop) {
  try {
    if (shop) {
      sessionStorage.setItem(STORAGE_KEY, shop)
    }
  } catch {
    /* ignore quota / private mode */
  }
}

function shopFromPath(pathname) {
  if (pathname === '/textile' || pathname.startsWith('/textile/')) {
    return 'textile'
  }
  if (pathname === '/baby' || pathname.startsWith('/baby/')) {
    return 'baby'
  }
  return null
}

function keepsLastShop(pathname) {
  return pathname === '/cart' || pathname.startsWith('/product/')
}

/**
 * Active shop for header/footer chrome.
 * /textile and /baby set it. /product/:sku and /cart keep the last tab shop.
 * Other routes have no shop.
 */
export function useShop() {
  const { pathname } = useLocation()
  const [lastShop, setLastShop] = useState(readStoredShop)
  const current = shopFromPath(pathname)

  useEffect(() => {
    if (current) {
      writeStoredShop(current)
      setLastShop(current)
    }
    const onProduct = (event) => setLastShop(event.detail)
    window.addEventListener(PRODUCT_SHOP_EVENT, onProduct)
    return () => window.removeEventListener(PRODUCT_SHOP_EVENT, onProduct)
  }, [current])

  return current || (keepsLastShop(pathname) ? lastShop : null)
}
