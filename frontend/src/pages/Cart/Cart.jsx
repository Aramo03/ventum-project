import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Check, ShoppingBag } from 'lucide-react'
import { useCartSnapshot } from '../../store/CartSnapshot.jsx'
import { deleteCartItem, updateCartItem } from './cart.js'
import CartItems from './CartItems.jsx'
import CheckoutForm from './CheckoutForm.jsx'
import './cart.css'

function BagNotice({ status, bill, refresh }) {
  const { t } = useTranslation()
  const guest = status === 'guest'
  const error = status === 'error' && !bill
  const loading = status === 'loading' && !bill
  const title = bill ? 'checkout.billLabel' : guest ? 'cartPage.signInTitle'
    : loading ? 'cartPage.loading' : error ? 'cartPage.loadError' : 'cartPage.emptyTitle'

  return (
    <div className="bag-notice ds-result">
      <section className="ds-message" role={error ? 'alert' : 'status'}>
        {bill ? <Check size={34} aria-hidden="true" /> : <ShoppingBag size={34} aria-hidden="true" />}
        <h1 className="ds-title">{t(title)}{bill ? ` ${bill}` : ''}</h1>
        {!loading && !error && (
          <p>{bill ? t('cartPage.cashPending', { bill }) : t(guest ? 'cartPage.signInMessage' : 'cartPage.emptyMessage')}</p>
        )}
        <div className="ds-actions">
          {error && <button className="ds-btn" type="button" onClick={refresh}>{t('account.retry')}</button>}
          {(guest || bill) && (
            <Link className="ds-btn" to="/account" state={guest ? { from: '/cart' } : undefined}>
              {t(guest ? 'account.login' : 'account.ordersTitle')} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
          {!loading && <Link className={guest || bill || error ? 'ds-link ds-hit' : 'ds-btn'} to="/">{t('cartPage.continue')}</Link>}
        </div>
      </section>
      <div className="bag-notice__cloth" aria-hidden="true" />
    </div>
  )
}

export default function Cart() {
  const { t } = useTranslation()
  const { search } = useLocation()
  const navigate = useNavigate()
  const { cart, status, refresh } = useCartSnapshot()
  const [submitting, setSubmitting] = useState(false)
  const [editing, setEditing] = useState(false)
  const [errorKey, setErrorKey] = useState('')
  const [bill, setBill] = useState('')
  const lock = useRef(false)
  const disabled = submitting || editing || status !== 'ready'
  const paymentReturn = new URLSearchParams(search).get('success') === '1'
  const signIn = () => navigate('/account', { state: { from: '/cart' } })

  async function changeItem(sku, quantity) {
    if (disabled || lock.current) return
    lock.current = true
    setEditing(true)
    setErrorKey('')
    try {
      if (quantity === 0) await deleteCartItem(sku)
      else await updateCartItem(sku, quantity)
    } catch (error) {
      if (error.response?.status === 401) signIn()
      else setErrorKey(quantity === 0 ? 'cartPage.removeError' : 'cartPage.updateError')
    } finally {
      lock.current = false
      setEditing(false)
    }
  }

  return (
    <main className="bag ds-wrap ds-section">
      {paymentReturn && !bill && <p className="bag__return ds-result" role="status">{t('cartPage.paymentReturn')}</p>}
      {!cart?.items?.length || bill ? (
        <BagNotice status={status} bill={bill} refresh={refresh} />
      ) : (
        <>
          <header className="bag__head">
            <p className="ds-kicker">{t('cart')} · {t('productCount', { count: cart.count })}</p>
            <h1 className="ds-title">{t('cartPage.title')}</h1>
          </header>
          <CartItems items={cart.items} disabled={disabled} onChange={changeItem} />
          {errorKey && <p className="ds-error ds-result" role="alert">{t(errorKey)}</p>}
          <CheckoutForm cart={cart} disabled={disabled} submitting={submitting} setSubmitting={setSubmitting}
            onExpired={signIn} onCash={(billNo) => {
              setBill(billNo)
              window.scrollTo({ top: 0, behavior: 'instant' })
            }} />
        </>
      )}
    </main>
  )
}
