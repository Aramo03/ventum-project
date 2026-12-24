import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import Header from './components/Header/Header.jsx'
import Footer from './components/Footer/Footer.jsx'
import Gateway from './pages/Gateway/Gateway.jsx'
import { useShop } from './design/useShop.js'
import { CartSnapshot } from './store/CartSnapshot.jsx'

const Textile = lazy(() => import('./pages/Textile/Textile.jsx'))
const Baby = lazy(() => import('./pages/Baby/Baby.jsx'))
const Cart = lazy(() => import('./pages/Cart/Cart.jsx'))
const ProductDetails = lazy(() =>
  import('./pages/ProductDetails/ProductDetails.jsx'),
)
const Account = lazy(() => import('./pages/Account/Account.jsx'))
const CheckoutResult = lazy(() => import('./pages/Checkout/CheckoutResult.jsx'))
const NotFound = lazy(() => import('./pages/NotFound/NotFound.jsx'))
const Design = lazy(() => import('./design/Design.jsx'))

function repairedPath(pathname) {
  const match = String(pathname || '').match(/https?:\/+/)
  if (!match || match.index === 0) return ''

  try {
    const url = new URL(pathname.slice(match.index).replace(/^(https?):\/+/, '$1://'))
    if (url.hostname !== window.location.hostname) return ''
    const next = `${url.pathname}${url.search}${url.hash}`
    return next && next !== pathname ? next : ''
  } catch {
    return ''
  }
}

function pageTitleKey(pathname) {
  if (pathname === '/') return 'pageTitles.gateway'
  if (pathname === '/textile') return 'pageTitles.textile'
  if (pathname === '/baby') return 'pageTitles.baby'
  if (pathname === '/account') return 'pageTitles.account'
  if (pathname === '/cart') return 'pageTitles.cart'
  if (pathname.startsWith('/product/')) return 'pageTitles.product'
  if (pathname === '/checkout/success') {
    return 'pageTitles.checkoutSuccess'
  }
  if (pathname === '/checkout/fail') {
    return 'pageTitles.checkoutFail'
  }
  if (pathname === '/404') return 'pageTitles.notFound'

  return 'pageTitles.notFound'
}

export default function App() {
  const { t, i18n } = useTranslation()
  const { pathname, hash } = useLocation()
  const content = useRef(null)
  const previousPath = useRef(pathname)

  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
    if (previousPath.current !== pathname) content.current?.focus({ preventScroll: true })
    previousPath.current = pathname
  }, [pathname, hash])
  const shop = useShop()
  const gluedPath = repairedPath(pathname)

  useEffect(() => {
    if (pathname === '/design') {
      document.title = 'Ventum · Design system'
      return
    }

    document.title = t(pageTitleKey(pathname))
  }, [pathname, t, i18n.language])

  const page = gluedPath ? (
    <Navigate to={gluedPath} replace />
  ) : (
    <Suspense
      fallback={
        <main className="page ds-loading" role="status">
          <span className="ds-loading__mark">Ventum</span>
          <span>{t('common.loading')}</span>
        </main>
      }
    >
      <Routes>
        <Route path="/" element={<Gateway />} />
        <Route path="/textile" element={<Textile />} />
        <Route path="/baby" element={<Baby />} />
        <Route path="/account" element={<Account />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:sku" element={<ProductDetails />} />
        <Route path="/checkout/success" element={<CheckoutResult variant="success" />} />
        <Route path="/checkout/fail" element={<CheckoutResult variant="fail" />} />
        <Route path="/design" element={<Design />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )

  return (
    <CartSnapshot>
      <div className="ds-shell" data-shop={shop || undefined}>
        <a className="ds-skip" href="#storefront">{t('nav.skip')}</a>
        <Header shop={shop} />
        <div key={pathname} id="storefront" className="ds-content" ref={content} tabIndex={-1}>
          {page}
        </div>
        <Footer shop={shop} />
      </div>
    </CartSnapshot>
  )
}
