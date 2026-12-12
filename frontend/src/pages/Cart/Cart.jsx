
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { mediaUrl } from '../../api/client.js'
import {
  CART_UPDATED_EVENT,
  checkout as startCheckout,
  deleteCartItem,
  fetchCartItemImage,
  getCart,
  notifyCartUpdated,
  submitPaymentForm,
  updateCartItem,
} from './cart.js'

import Motifs from '../../design/Motifs.jsx'
import '../../design/controls.css'
import './cart.css'

const TOKEN_KEY = 'ventum_access_token'
const CART_PAYMENT_KEY = 'ventum_checkout_payment'

const EMPTY_CART = {
  items: [],
  count: 0,
  total: '0.00',
}

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  city: '',
  address: '',
  apartmentPhone: '',
  postalCode: '',
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 7h11v8H3V7zm12 2h2.4L20 12.2V15h-5V9zM6.5 19a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6zm9.2 0a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6z"
      />
    </svg>
  )
}

function StoreIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 9.5 5.2 5h13.6L20 9.5c0 1.4-1.1 2.5-2.5 2.5-.6 0-1.2-.2-1.6-.6-.4.4-1 .6-1.6.6s-1.2-.2-1.6-.6c-.4.4-1 .6-1.6.6s-1.2-.2-1.6-.6c-.4.4-1 .6-1.6.6A2.5 2.5 0 0 1 4 9.5zM6 13h12v6H6v-6zm2 2v2h3v-2H8z"
      />
    </svg>
  )
}

function CashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 7h18v10H3V7zm2 2v6h14V9H5zm7 4.2A2.2 2.2 0 1 1 12 8.8a2.2 2.2 0 0 1 0 4.4z"
      />
    </svg>
  )
}

function CardIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 6h18v12H3V6zm2 3v2h14V9H5zm0 4v3h6v-3H5z"
      />
    </svg>
  )
}

function getStoreLabel(store, t) {
  if (store === 'textile') return t('stores.textile')
  if (store === 'baby') return t('stores.baby')
  return store || ''
}

function getInitialPaymentChoice() {
  try {
    const choice = sessionStorage.getItem(CART_PAYMENT_KEY)
    return choice === 'cash' || choice === 'card' ? choice : 'card'
  } catch {
    return 'card'
  }
}

export default function Cart() {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingSku, setUpdatingSku] = useState(null)
  const [removingSku, setRemovingSku] = useState(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [images, setImages] = useState({})
  const removeAnimationResolve = useRef(null)

  const [form, setForm] = useState(INITIAL_FORM)
  const [delivery, setDelivery] = useState('yerevan')
  const [payment, setPayment] = useState(getInitialPaymentChoice)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [orderNotice, setOrderNotice] = useState('')

  const isAuthenticated = Boolean(
    localStorage.getItem(TOKEN_KEY)
  )

  const hasContactDetails = [form.firstName, form.lastName, form.phone]
    .every((value) => value.trim())
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  const hasDeliveryDetails = delivery === 'pickup' || [
    form.address,
    form.city,
    form.postalCode,
  ].every((value) => value.trim())
  const isCheckoutDetailsComplete = hasContactDetails
    && hasValidEmail
    && hasDeliveryDetails
  const isCheckoutEligible = isCheckoutDetailsComplete && acceptedTerms

  const paymentReturn =
    new URLSearchParams(location.search).get('success') === '1'

  useEffect(() => {
    try {
      sessionStorage.removeItem(CART_PAYMENT_KEY)
    } catch {
      // The selected payment method still works in local component state.
    }
  }, [])

  const loadCart = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setCart(EMPTY_CART)
      setLoading(false)
      return
    }

    try {
      setError('')

      const data = await getCart()

      setCart({
        items: Array.isArray(data?.items) ? data.items : [],
        count: data?.count ?? 0,
        total: data?.total ?? '0.00',
      })
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate('/account', { state: { from: '/cart' } })
      } else {
        setError(t('cartPage.loadError'))
      }
    } finally {
      setLoading(false)
    }
  }, [navigate, t])

  useEffect(() => {
    loadCart()
    window.addEventListener(CART_UPDATED_EVENT, loadCart)
    return () => window.removeEventListener(CART_UPDATED_EVENT, loadCart)
  }, [loadCart])

  useEffect(() => {
    let active = true

    const skus = cart.items
      .map((item) => item.sku)
      .filter(Boolean)

    skus.forEach((sku) => {
      fetchCartItemImage(sku)
        .then((image) => {
          if (active) {
            setImages((current) => ({
              ...current,
              [sku]: image || '',
            }))
          }
        })
        .catch(() => {
          if (active) {
            setImages((current) => ({
              ...current,
              [sku]: '',
            }))
          }
        })
    })

    return () => {
      active = false
    }
  }, [cart.items])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const updateQuantity = async (sku, qty) => {
    if (!Number.isInteger(qty) || qty < 1) return

    try {
      setUpdatingSku(sku)
      setError('')

      await updateCartItem(sku, qty)
      await loadCart()
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate('/account', { state: { from: '/cart' } })
      } else {
        setError(t('cartPage.updateError'))
      }
    } finally {
      setUpdatingSku(null)
  setError('')
  setUpdatingSku(sku)

  setCart((current) => {
    const items = current.items.map((item) => {
      if (item.sku !== sku) return item

      const price = Number(item.price ?? 0)

      return {
        ...item,
        qty,
        line_total: (price * qty).toFixed(2),
      }
    })

    const total = items.reduce(
      (sum, item) => sum + Number(item.line_total ?? 0),
      0,
    )

    return {
      ...current,
      items,
      count: items.reduce(
        (sum, item) => sum + Number(item.qty ?? 0),
        0,
      ),
      total: total.toFixed(2),
    }
  }

  const removeItem = async (sku) => {
    try {
      setUpdatingSku(sku)
      setError('')

      await deleteCartItem(sku)

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        await new Promise((resolve) => {
          removeAnimationResolve.current = resolve
          setRemovingSku(sku)
        })
      }

      await loadCart()
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate('/account', { state: { from: '/cart' } })
      } else {
        setError(t('cartPage.removeError'))
      }
    } finally {
      removeAnimationResolve.current = null
      setRemovingSku(null)
      setUpdatingSku(null)
    }
  }

  const handleCheckout = async (event) => {
    event?.preventDefault?.()
    if (!cart.items.length || checkoutLoading || !isCheckoutEligible) return

    try {
      setCheckoutLoading(true)
      setError('')
      setOrderNotice('')

      const code = (i18n.resolvedLanguage || i18n.language || 'am').split('-')[0]
      const language = code === 'hy' ? 'am' : code
      const supportedLanguage = ['am', 'en', 'ru'].includes(language)
        ? language
        : null
      const selectedPayment = delivery === 'pickup' ? 'cash' : payment
      const payload = {
        ...(supportedLanguage ? { language: supportedLanguage } : {}),
        payment: selectedPayment,
        fulfillment: delivery,
      }
      const data = await startCheckout(payload)

      if (selectedPayment === 'cash') {
        if (data?.payment !== 'cash' || typeof data?.bill_no !== 'string') {
          throw new Error('Invalid cash checkout response')
        }

        setCart(EMPTY_CART)
        setOrderNotice(data.bill_no)
        notifyCartUpdated()
        setCheckoutLoading(false)
        return
      }

      const paymentUrl = data?.payment_url
      const fields = data?.fields

      if (
        typeof paymentUrl !== 'string' ||
        !paymentUrl.trim()
      ) {
        throw new Error('Missing payment URL')
      }

      if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
        throw new Error('Missing payment fields')
      }

      const resolvedUrl = new URL(paymentUrl)

      if (
        !['http:', 'https:'].includes(resolvedUrl.protocol)
      ) {
        throw new Error('Invalid payment URL')
      }

      submitPaymentForm(resolvedUrl.href, fields)
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        navigate('/account', { state: { from: '/cart' } })
      } else {
        setError(t('cartPage.checkoutError'))
      }
      setCheckoutLoading(false)
    }
  }

  const firstItem = cart.items[0]
  const firstImage = firstItem
    ? images[firstItem.sku]
    : ''

  return (
    <main className="cart-page">
      <Motifs layout="field" />
      <header className="cart-page__header">
        <div className="cart-page__breadcrumbs">
          <Link className="ds-hit" to="/">{t('cartPage.crumbHome')}</Link>
          <span>/</span>
          <span aria-current="page">{t('cartPage.crumbCart')}</span>
          <span>/</span>
          <span aria-current="step">{t('cartPage.crumbCheckout')}</span>
        </div>

        <h1>{t('cartPage.title')}</h1>
        <p>{t('cartPage.lead')}</p>

        <ol className="checkout-steps" aria-label={t('cartPage.title')}>
          <li className="checkout-steps__item">
            <span aria-hidden="true">✓</span>
            {t('cartPage.stepCart')}
          </li>

          <li className="checkout-steps__line" aria-hidden="true" />

          <li className="checkout-steps__item checkout-steps__item--active" aria-current="step">
            <span aria-hidden="true">2</span>
            {t('cartPage.stepCheckout')}
          </li>

          <li className="checkout-steps__line" aria-hidden="true" />

          <li className="checkout-steps__item">
            <span aria-hidden="true">3</span>
            {t('cartPage.stepDone')}
          </li>
        </ol>
      </header>

      {paymentReturn && (
        <p className="vt-status ds-result" role="status">
          {t('cartPage.paymentReturn')}
        </p>
      )}

      {!isAuthenticated && (
        <section className="vt-status">
          <h2>{t('cartPage.signInTitle')}</h2>
          <p>{t('cartPage.signInMessage')}</p>
          <p>{t('productCard.signInNeed')}</p>

          <Link
            className="vt-button ds-hit"
            to="/account"
            state={{ from: '/cart' }}
          >
            {t('accountLink')}
          </Link>
        </section>
      )}

      {isAuthenticated && loading && (
          <p className="vt-status" role="status">
          {t('cartPage.loading')}
        </p>
      )}

      {error && (
        <p
          className="vt-status vt-status--error ds-result"
          role="alert"
        >
          {error}
        </p>
      )}

      {orderNotice && (
        <section className="vt-status ds-result" role="status">
          <p>{t('cartPage.cashPending', { bill: orderNotice })}</p>
        </section>
      )}

      {isAuthenticated &&
        !loading &&
        cart.items.length === 0 &&
        !orderNotice && (
          <section className="vt-status cart-empty">
            <h2>{t('cartPage.emptyTitle')}</h2>
            <p>{t('cartPage.emptyMessage')}</p>

            <Link className="vt-button ds-hit" to="/">
              {t('cartPage.continue')}
            </Link>
            <button
              type="button"
              className="vt-button ds-hit"
              onClick={handleCheckout}
              disabled={!cart.items.length || checkoutLoading || !isCheckoutEligible}
            >
              {checkoutLoading
                ? t('cartPage.processing')
                : t('cartPage.checkout')}
            </button>
          </section>
        )}

      {isAuthenticated &&
        !loading &&
        cart.items.length > 0 && (
          <form
            className="checkout-layout"
            onSubmit={handleCheckout}
          >
            {/* LEFT: PRODUCT */}
            <aside className="checkout-product">
              <div className="checkout-product__top">
                <span>{t('productDetails.about')}</span>
              </div>

              {firstItem && (
                <div className="checkout-product__content">
                  <div className="checkout-product__image">
                    {firstImage ? (
                      <img
                        src={mediaUrl(firstImage)}
                        alt={firstItem.name || firstItem.sku}
                      />
                    ) : (
                      <span>{t('cartPage.noImage')}</span>
                    )}
                  </div>

                  <h2>
                    {firstItem.name || firstItem.sku}
                  </h2>

                  <p className="checkout-product__description">
                    {getStoreLabel(firstItem.store, t)}
                  </p>

                  <div className="checkout-product__price">
                    <strong>
                      {firstItem.price ?? cart.total}{' '}
                      {t('checkout.currency')}
                    </strong>
                  </div>
                </div>
              )}

              <div className="checkout-product__list">
                {cart.items.map((item) => {
                  const sku = item.sku
                  const quantity = Number(item.qty ?? 1)

                  return (
                    <div
                      className={`checkout-product__row ds-swap${removingSku === sku ? ' cart-row--removing' : ''}`}
                      key={`${sku}-${quantity}`}
                      onAnimationEnd={(event) => {
                        if (
                          event.target === event.currentTarget &&
                          event.animationName === 'cart-row-remove' &&
                          removingSku === sku
                        ) {
                          removeAnimationResolve.current?.()
                        }
                      }}
                    >
                      <div>
                        <strong>
                          {item.name || sku}
                        </strong>

                        <span>{t('cartPage.sku')}: {sku}</span>

                        {item.store ? <span>{getStoreLabel(item.store, t)}</span> : null}

                        <span>
                          {t('cartPage.price')}: {item.price}{' '}
                          {t('checkout.currency')}
                        </span>

                        <span>
                          {t('cartPage.subtotal')}: {item.line_total ?? item.price}{' '}
                          {t('checkout.currency')}
                        </span>
                      </div>

                      <div className="checkout-quantity">
                        <button
                          type="button"
                          className="ds-hit"
                          aria-label={t('cartPage.decreaseQuantity')}
                          disabled={
                            updatingSku === sku ||
                            quantity <= 1
                          }
                          onClick={() =>
                            updateQuantity(sku, quantity - 1)
                          }
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          className="ds-hit"
                          aria-label={t('cartPage.increaseQuantity')}
                          disabled={updatingSku === sku}
                          onClick={() =>
                            updateQuantity(sku, quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                          className="checkout-remove ds-hit"
                        disabled={updatingSku === sku}
                        onClick={() => removeItem(sku)}
                      >
                        {t('cartPage.remove')}
                      </button>
                    </div>
                  )
                })}
              </div>
            </aside>

            {/* CENTER: CHECKOUT FORM */}
            <section className="checkout-form">
              {/* Personal information */}
              <div className="checkout-section">
                <div className="checkout-section__heading">
                  <span className="checkout-section__number">
                    01
                  </span>

                  <div>
                    <h2>{t('cartPage.contactTitle')}</h2>
                    <p>{t('cartPage.contactDescription')}</p>
                  </div>
                </div>

                <div className="checkout-fields">
                  <label>
                    {t('cartPage.firstName')}
                    <input
                      name="firstName"
                      autoComplete="given-name"
                      required
                      value={form.firstName}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    {t('cartPage.lastName')}
                    <input
                      name="lastName"
                      autoComplete="family-name"
                      required
                      value={form.lastName}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    {t('cartPage.phone')}
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </label>

                  <label>
                    {t('cartPage.email')}
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                    />
                  </label>
                </div>
              </div>

              {/* Delivery */}
              <div className="checkout-section">
                <div className="checkout-section__heading">
                  <span className="checkout-section__number">
                    02
                  </span>

                  <div>
                    <h2>{t('cartPage.fulfillmentTitle')}</h2>
                    <p>{t('cartPage.fulfillmentDescription')}</p>
                  </div>
                </div>

                <div className="checkout-options">
                  <label
                    className={`checkout-option ds-hit ${
                      delivery === 'yerevan'
                        ? 'checkout-option--active'
                        : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value="yerevan"
                      checked={delivery === 'yerevan'}
                      onChange={() => setDelivery('yerevan')}
                    />

                    <span className="checkout-option__icon">
                      <TruckIcon />
                    </span>

                    <span>
                      <strong>{t('cartPage.fulfillmentYerevan')}</strong>
                      <small>{t('cartPage.deliveryTime')}</small>
                    </span>
                  </label>

                  <label
                    className={`checkout-option ds-hit ${
                      delivery === 'pickup'
                        ? 'checkout-option--active'
                        : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value="pickup"
                      checked={delivery === 'pickup'}
                      onChange={() => {
                        setDelivery('pickup')
                        setPayment('cash')
                      }}
                    />

                    <span className="checkout-option__icon">
                      <StoreIcon />
                    </span>

                    <span>
                      <strong>{t('cartPage.fulfillmentPickup')}</strong>
                      <small>{t('cartPage.pickupReady')}</small>
                    </span>
                  </label>
                </div>

                {delivery === 'yerevan' ? (
                  <>
                    <div className="checkout-fields">
                      <label className="checkout-fields__full">
                        {t('cartPage.address')}
                        <input
                          name="address"
                          autoComplete="street-address"
                          required
                          value={form.address}
                          onChange={handleChange}
                        />
                      </label>

                      <label className="checkout-fields__full">
                        {t('cartPage.apartmentPhone')}
                        <input
                          name="apartmentPhone"
                          type="tel"
                          value={form.apartmentPhone}
                          onChange={handleChange}
                        />
                      </label>

                      <label>
                        {t('cartPage.city')}
                        <input
                          name="city"
                          autoComplete="address-level2"
                          required
                          value={form.city}
                          onChange={handleChange}
                        />
                      </label>

                      <label>
                        {t('cartPage.postalCode')}
                        <input
                          name="postalCode"
                          autoComplete="postal-code"
                          required
                          value={form.postalCode}
                          onChange={handleChange}
                        />
                      </label>
                    </div>

                    <p className="checkout-callout">
                      {t('cartPage.deliveryTime')}
                    </p>
                  </>
                ) : (
                  <div className="checkout-store">
                    {t('cartPage.pickupReady')}
                  </div>
                )}
              </div>

              {delivery === 'yerevan' && (
              <div className="checkout-section">
                <div className="checkout-section__heading">
                  <span className="checkout-section__number">
                    03
                  </span>

                  <div>
                    <h2>{t('cartPage.paymentTitle')}</h2>
                    <p>{t('cartPage.paymentDescription')}</p>
                  </div>
                </div>

                <div className="checkout-options">
                  <label
                    className={`checkout-option ds-hit ${
                      payment === 'cash'
                        ? 'checkout-option--active'
                        : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cash"
                      checked={payment === 'cash'}
                      onChange={() => setPayment('cash')}
                    />

                    <span className="checkout-option__icon">
                      <CashIcon />
                    </span>

                    <span>
                      <strong>{t('cartPage.cashTitle')}</strong>
                      <small>{t('cartPage.cashDescription')}</small>
                    </span>
                  </label>

                  <label
                    className={`checkout-option ds-hit ${
                      payment === 'card'
                        ? 'checkout-option--active'
                        : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      checked={payment === 'card'}
                      onChange={() => setPayment('card')}
                    />

                    <span className="checkout-option__icon">
                      <CardIcon />
                    </span>

                    <span>
                      <strong>{t('cartPage.cardTitle')}</strong>
                      <small>{t('cartPage.cardDescription')}</small>
                    </span>
                  </label>
                </div>

                <p className="checkout-callout">
                  {payment === 'card'
                    ? t('cartPage.cardRedirectHint')
                    : t('cartPage.cashDescription')}
                </p>

                <div className="checkout-payment-logos">
                  <span className="ds-pay ds-pay--visa">
                    VISA
                  </span>

                  <span className="ds-pay ds-pay--mastercard">
                    Mastercard
                  </span>
                </div>
              </div>
              )}
            </section>

            {/* RIGHT: SUMMARY */}
            <aside className="checkout-summary">
              <div className="checkout-summary__heading">
                <h2>{t('yourOrder')}</h2>
                <span>{t('productCount', { count: cart.count })}</span>
              </div>

              <div className="checkout-summary__items">
                {cart.items.map((item) => (
                  <div
                    className="checkout-summary__item"
                    key={item.sku}
                  >
                    <div className="checkout-summary__image">
                      {images[item.sku] ? (
                        <img
                          src={mediaUrl(images[item.sku])}
                          alt={item.name || item.sku}
                        />
                      ) : (
                        <span>{t('cartPage.noImage')}</span>
                      )}
                    </div>

                    <div>
                      <strong>
                        {item.name || item.sku}
                      </strong>

                      <small>{t('cartPage.qtyLine', { count: item.qty ?? 1 })}</small>
                    </div>

                    <span>
                      {item.line_total ?? item.price}{' '}
                      {t('checkout.currency')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="checkout-summary__line">
                <span>{t('cartPage.goods')}</span>
                <strong>
                  {cart.total} {t('checkout.currency')}
                </strong>
              </div>

              <div className="checkout-summary__total">
                <span>{t('cartPage.grandTotal')}</span>
                <strong>
                  {cart.total} {t('checkout.currency')}
                </strong>
              </div>

              {!isCheckoutDetailsComplete && (
                <p className="checkout-summary__secure ds-result" role="status">
                  {t('cartPage.fillRequiredFields')}
                </p>
              )}

              {isCheckoutDetailsComplete && !acceptedTerms && (
                <p className="checkout-summary__secure ds-result" role="status">
                  {t('cartPage.acceptTermsHint')}
                </p>
              )}

              <label className="checkout-consent">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  required
                  onChange={(event) => setAcceptedTerms(event.target.checked)}
                />
                <span>{t('cartPage.terms')}</span>
              </label>

              <button
                type="submit"
                className="checkout-submit ds-hit"
                disabled={!cart.items.length || checkoutLoading || !isCheckoutEligible}
              >
                {checkoutLoading
                  ? t('cartPage.processing')
                  : delivery === 'pickup' || payment === 'cash'
                    ? t('cartPage.placeCash')
                    : t('cartPage.pay')}

                <span>→</span>
              </button>

              <p className="checkout-summary__secure">{t('cartPage.secure')}</p>
            </aside>
          </form>
        )}
    </main>
  )
}
