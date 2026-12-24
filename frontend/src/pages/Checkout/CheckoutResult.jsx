import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, RefreshCw } from 'lucide-react'
import ThreadMark from '../../design/ThreadMark.jsx'
import OrderSlip from '../../components/OrderSlip/OrderSlip.jsx'
import { billFromSearch, checkoutStatusMessage, fetchOrderByBill, isPaidStatus } from './checkout.js'
import './checkout.css'

function Receipt({ bill, variant }) {
  const { t } = useTranslation()
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState({ loading: !!bill })
  useEffect(() => {
    if (!bill) return
    let current = true
    setState({ loading: true })
    fetchOrderByBill(bill)
      .then((order) => {
        if (current) setState(order?.bill_no === bill ? { order } : { loadError: true })
      })
      .catch(() => { if (current) setState({ loadError: true }) })
    return () => { current = false }
  }, [bill, attempt])

  const paid = isPaidStatus(state.order?.status)
  const status = checkoutStatusMessage({ bill, variant, t, ...state })
  return (
    <section className="return-slip" aria-labelledby="return-title">
      <div className="return-slip__mark">
        <ThreadMark />
        <p className="ds-kicker">{t(variant === 'fail' && !paid ? 'checkout.eyebrowFail' : 'checkout.eyebrowSuccess')}</p>
      </div>
      <div role="status" aria-live="polite">
        <h1 key={status} className="ds-title ds-swap" id="return-title">{status}</h1>
      </div>
      {bill && <p>{t('checkout.billLabel')} · <strong>{bill}</strong></p>}
      {state.order && <OrderSlip order={state.order} />}
      {bill && !paid && state.order?.status !== 'cancelled' && (
        <button className="ds-link ds-hit" disabled={state.loading}
          type="button" onClick={() => setAttempt((value) => value + 1)}>
          <RefreshCw size={16} aria-hidden="true" />{t('account.retry')}
        </button>
      )}
      <div className="ds-actions">
        <Link to="/account" className="ds-btn">{t('account.ordersTitle')} <ArrowRight size={18} /></Link>
        <Link to="/cart" className="ds-link ds-hit">{t('checkout.backToCart')}</Link>
        <Link to="/" className="ds-link ds-hit">{t('pages.goHome')}</Link>
      </div>
    </section>
  )
}

export default function CheckoutResult({ variant }) {
  const { search } = useLocation()
  const bill = billFromSearch(search)
  return (
    <main className="checkout-result ds-section">
      <Receipt key={bill} bill={bill} variant={variant} />
    </main>
  )
}
