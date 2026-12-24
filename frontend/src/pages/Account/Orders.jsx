import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight } from 'lucide-react'
import Price from '../../design/Price.jsx'
import Dialog from '../../components/Dialog/Dialog.jsx'
import OrderSlip, { OrderStatus } from '../../components/OrderSlip/OrderSlip.jsx'
import CashReceipt from '../../components/CashReceipt/CashReceipt.jsx'
import { isCashOrder } from '../../components/CashReceipt/cashReceipt.js'
import { isPaidStatus } from '../Checkout/checkout.js'
import { cancelOrder, fetchOrderDetails, fetchOrders, formatOrderDate, orderItemCount } from './account.js'

function OrderFeedback({ failed, retry }) {
  const { t } = useTranslation()
  return failed ? (
    <div role="alert" className="order-feedback">
      <p>{t('account.ordersError')}</p>
      <button type="button" className="ds-link ds-hit" onClick={retry}>{t('account.retry')}</button>
    </div>
  ) : (
    <div className="order-feedback ds-skeleton" role="status">
      {t('account.ordersLoading')}<i /><i />
    </div>
  )
}

function Summary({ orders }) {
  const { t } = useTranslation()
  const paid = orders.filter((order) => isPaidStatus(order.status))
  const pending = orders.filter((order) => order.status === 'pending')
  const paidTotal = paid.reduce((sum, order) => sum + Math.round(Number(order.amount) * 100), 0)
  return (
    <dl className="order-summary">
      <div><dt>{t('account.orderAll')}</dt><dd>{orders.length}</dd></div>
      <div><dt>{t('account.orderPending')}</dt><dd>{pending.length}</dd></div>
      <div><dt>{t('account.orderPaid')}</dt><dd>{paid.length}</dd></div>
      <div><dt>{t('account.paidSum')}</dt><dd><Price value={paidTotal / 100} /></dd></div>
    </dl>
  )
}

function OrderDetail({ bill, dismiss, onUpdate, onRemove }) {
  const { t } = useTranslation()
  const [order, setOrder] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [receipt, setReceipt] = useState(false)
  const [armed, setArmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [cancelError, setCancelError] = useState(false)

  useEffect(() => {
    let current = true
    setFailed(false)
    fetchOrderDetails(bill)
      .then((result) => {
        if (!current) return
        if (result?.bill_no !== bill) setFailed(true)
        else {
          setOrder(result)
          onUpdate(result)
        }
      })
      .catch(() => { if (current) setFailed(true) })
    return () => { current = false }
  }, [bill, attempt, onUpdate])

  async function cancel() {
    if (order?.status !== 'pending' || busy || !armed) return
    setBusy(true)
    setCancelError(false)
    try {
      const result = await cancelOrder(bill)
      if (result?.bill_no !== bill) throw new Error('Unexpected order response')
      setOrder(result)
      onUpdate(result)
      setArmed(false)
    } catch {
      setCancelError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog label={t('account.orderOpen', { bill })} className="order-detail" onDismiss={dismiss}>
      <h2 className="ds-heading">{bill}</h2>
      {!order ? <OrderFeedback failed={failed} retry={() => setAttempt(attempt + 1)} /> : (
        <>
          <p className="ds-swap" role="status" key={order.status}><OrderStatus status={order.status} /></p>
          <OrderSlip order={order} />
          {order.status === 'pending' && (
            <div className="order-detail__actions">
              {cancelError && <p role="alert" className="ds-error ds-result">{t('account.cancelError')}</p>}
              {!armed ? (
                <button className="ds-link ds-hit" type="button" onClick={() => setArmed(true)}>
                  {t('account.cancelOrder')}
                </button>
              ) : (
                <div className="ds-result">
                  <p>{t('account.cancelConfirm')}</p>
                  <div className="ds-actions">
                    <button type="button" className="ds-btn ds-btn--cash" disabled={busy} onClick={cancel}>
                      {t(busy ? 'account.cancelling' : 'account.cancelYes')}
                    </button>
                    <button type="button" className="ds-link ds-hit" disabled={busy}
                      onClick={() => { setArmed(false); setCancelError(false) }}>{t('account.cancelKeep')}</button>
                  </div>
                </div>
              )}
            </div>
          )}
          {!armed && isCashOrder(order) && order.status !== 'cancelled' && (
            <button className="ds-btn" type="button" aria-haspopup="dialog" onClick={() => setReceipt(true)}>
              {t('account.receipt')}
            </button>
          )}
          {receipt && <CashReceipt order={order} onConfirm={onRemove} onClose={() => setReceipt(false)} />}
        </>
      )}
    </Dialog>
  )
}

export default function Orders() {
  const { t, i18n } = useTranslation()
  const [orders, setOrders] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [bill, setBill] = useState(null)
  const history = useRef(null)
  const update = useCallback((updated) => {
    setOrders((items) => items.map((item) => item.bill_no === updated.bill_no ? updated : item))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setFailed(false)
    fetchOrders(controller.signal)
      .then((items) => { if (!controller.signal.aborted) setOrders(items) })
      .catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [attempt])

  function remove() {
    setOrders((items) => items.filter((item) => item.bill_no !== bill))
    setBill(null)
    requestAnimationFrame(() => history.current?.focus())
  }

  if (!orders) return <OrderFeedback failed={failed} retry={() => setAttempt(attempt + 1)} />
  return (
    <section ref={history} tabIndex={-1} aria-label={t('account.ordersTitle')} className="orders ds-swap">
      <Summary orders={orders} />
      {orders.length === 0 ? (
        <div className="orders__empty">
          <h2 className="ds-heading">{t('account.ordersEmpty')}</h2>
          <div className="ds-actions">
            <Link className="ds-link ds-hit" to="/textile">{t('stores.textile')} <ArrowUpRight size={17} /></Link>
            <Link className="ds-link ds-hit" to="/baby">{t('stores.baby')} <ArrowUpRight size={17} /></Link>
          </div>
        </div>
      ) : (
        <ul>
          {orders.map((order) => (
            <li key={order.bill_no}>
              <button className="orders__open" type="button" aria-haspopup="dialog"
                onClick={() => setBill(order.bill_no)}>
                <span>
                  <strong>{order.bill_no}</strong>
                  <small>{formatOrderDate(order.created_at, i18n.resolvedLanguage)}</small>
                </span>
                <span>
                  <OrderStatus status={order.status} />
                  <small>
                    {t('account.itemCount', { count: orderItemCount(order) })}
                    {isCashOrder(order) && ` · ${t('productCard.cash')}`}
                  </small>
                </span>
                <Price value={order.amount} />
                <ArrowUpRight size={19} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {bill && <OrderDetail key={bill} bill={bill} dismiss={() => setBill(null)}
        onUpdate={update} onRemove={remove} />}
    </section>
  )
}
