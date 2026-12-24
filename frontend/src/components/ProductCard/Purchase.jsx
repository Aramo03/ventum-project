import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, CreditCard, Banknote, ShoppingBag, Trash2 } from 'lucide-react'
import { useCartSnapshot } from '../../store/CartSnapshot.jsx'
import { deleteCartItem, rememberPayment, updateCartItem } from '../../pages/Cart/cart.js'
import { addProductToCart, productPath } from './productCard.js'
import Quantity from './Quantity.jsx'
import './purchase.css'

const failures = {
  add: 'productCard.failed',
  remove: 'cartPage.removeError',
  quantity: 'cartPage.updateError',
}

export default function Purchase({ product, compact = false, onAdded }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { cart, status, refresh } = useCartSnapshot()
  const [expanded, setExpanded] = useState(false)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState(null)
  const [added, setAdded] = useState(false)
  const lock = useRef(false)
  const { sku, copy } = product
  const line = cart?.items?.find((item) => item.sku === sku)
  const disabled = pending || status === 'loading'

  async function change(action, value) {
    if (lock.current || disabled || !sku) return
    lock.current = true
    setPending(true)
    setFailure(null)
    setAdded(false)
    try {
      if (action === 'remove') await deleteCartItem(sku)
      else if (action === 'quantity') await updateCartItem(sku, value)
      else {
        await addProductToCart(sku)
        if (value) rememberPayment(value)
        setAdded(true)
        setExpanded(false)
        onAdded?.()
      }
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/account', { state: { from: productPath(sku) } })
      } else {
        setFailure({ action, value })
      }
    } finally {
      lock.current = false
      setPending(false)
    }
  }

  if (!sku || product.is_published === false) return <p>{t('productCard.unavailable')}</p>
  if (status === 'error') {
    return <button className="ds-link ds-hit" type="button" onClick={refresh}>{t('cartPage.loadError')} {t('catalogState.retry')}</button>
  }

  return (
    <div className={`purchase${compact ? ' purchase--compact' : ''}`} aria-busy={disabled}>
      {line ? (
        <div className="purchase__line ds-swap">
          {!compact && (
            <Quantity value={line.qty} disabled={disabled} onChange={(qty) => change('quantity', qty)} />
          )}
          <Link to="/cart" className={compact ? 'ds-link ds-hit' : 'ds-btn'}>
            <Check size={16} aria-hidden="true" />
            {t(compact ? 'productCard.inCart' : 'productDetails.openCart')}
          </Link>
          {compact && (
            <button className="ds-icon ds-hit" type="button" aria-label={t('cartPage.remove')}
              disabled={disabled} onClick={() => change('remove')}>
              <Trash2 size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="purchase__line">
            <button
              type="button"
              className="purchase__add"
              disabled={disabled}
              aria-label={pending ? t('productCard.adding') : copy?.add_to_cart || t('productCard.addToCart')}
              onClick={() => change('add')}
            >
              {pending ? <span className="ds-btn__spinner" /> : <ShoppingBag size={18} aria-hidden="true" />}
              <span className="purchase__label">
                {pending ? t('productCard.adding') : copy?.add_to_cart || t('productCard.addToCart')}
              </span>
            </button>
            <button className="purchase__toggle" type="button" disabled={disabled}
              aria-label={t('edition.itemOptions')} title={t('edition.itemOptions')} aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}>
              <ChevronDown size={17} aria-hidden="true" />
            </button>
          </div>
          {expanded && (
            <div className="purchase__methods ds-result">
              <p>{t('edition.paymentNote')}</p>
              <button type="button" className="ds-link ds-hit" disabled={disabled} onClick={() => change('add', 'card')}>
                <CreditCard size={17} aria-hidden="true" />{copy?.card_label || t('productCard.card')}
              </button>
              <button type="button" className="ds-link ds-hit" disabled={disabled} onClick={() => change('add', 'cash')}>
                <Banknote size={17} aria-hidden="true" />{copy?.cash_label || t('productCard.cash')}
              </button>
            </div>
          )}
        </>
      )}
      <span className="sr-only" role="status">{added && line ? t('productCard.added') : ''}</span>
      {failure && (
        <p className="ds-error ds-result" role="alert">
          {t(failures[failure.action])}{' '}
          <button className="ds-link ds-hit" type="button"
            onClick={() => change(failure.action, failure.value)}>{t('catalogState.retry')}</button>
        </p>
      )}
    </div>
  )
}
