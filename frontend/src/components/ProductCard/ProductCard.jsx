
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import {
  addProductToCart,
  formatProductPrice,
  productAvailable,
  productExtras,
  productImageSrc,
} from './productCard'

import {
  getCart,
  deleteCartItem,
  CART_UPDATED_EVENT,
} from '../../pages/Cart/cart.js'

import '../../design/controls.css'
import './productCard.css'

export default function ProductCard({
  product,
  brand,
  onQuickView,
  quickViewLabel,
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const pendingRef = useRef(false)

  const [pending, setPending] = useState(null)
  const [quantity, setQuantity] = useState(0)
  const [cartReady, setCartReady] = useState(true)
  const [note, setNote] = useState(null)

  const extras = productExtras(product)
  const available = productAvailable(product)
  const sizeKey = extras.sizes.map((item) => item.id).join('|')

  const [selectedSize, setSelectedSize] = useState('')

  useEffect(() => {
    const sizes = productExtras(product).sizes
    const preset = sizes.find((item) => item.selected)

    setSelectedSize(preset?.id || sizes[0]?.id || '')
  }, [product, sizeKey])

  const imageSrc = productImageSrc(product?.image)
  const salePrice = formatProductPrice(product?.price)

  const shop =
    brand === 'baby' || brand === 'textile'
      ? brand
      : undefined

  const locked = !product?.sku

  const detailsPath = product?.sku
    ? `/product/${encodeURIComponent(product.sku)}`
    : ''

  // Load current quantity from cart
  useEffect(() => {
    let active = true

    async function syncCart() {
      try {
        const data = await getCart()

        if (!active) return

        const items = Array.isArray(data?.items)
          ? data.items
          : []

        const item = items.find(
          (item) => String(item.sku) === String(product?.sku)
        )

        setQuantity(Number(item?.qty ?? 0))
      } catch {
        if (active) {
          setQuantity(0)
        }
      } finally {
        if (active) {
          setCartReady(true)
        }
      }
    }

    syncCart()

    window.addEventListener(CART_UPDATED_EVENT, syncCart)

    return () => {
      active = false
      window.removeEventListener(CART_UPDATED_EVENT, syncCart)
    }
  }, [product?.sku])

  function showNote(type, key) {
    setNote({ type, key })
  }

  // Add product to cart
  async function handleAddToCart(paymentChoice) {
    if (
      pendingRef.current ||
      locked ||
      !cartReady
    ) return

    pendingRef.current = true
    setPending('add')
    let previousPaymentChoice = null

    if (paymentChoice === 'card' || paymentChoice === 'cash') {
      try {
        previousPaymentChoice = sessionStorage.getItem(CART_PAYMENT_KEY)
        sessionStorage.setItem(CART_PAYMENT_KEY, paymentChoice)
      } catch {
        previousPaymentChoice = null
      }
    }

    try {
      await addProductToCart(product.sku)

      setQuantity(1)
      showNote('ok', 'productCard.added')
    } catch (error) {
      if (paymentChoice === 'card' || paymentChoice === 'cash') {
        try {
          if (previousPaymentChoice) {
            sessionStorage.setItem(CART_PAYMENT_KEY, previousPaymentChoice)
          } else {
            sessionStorage.removeItem(CART_PAYMENT_KEY)
          }
        } catch {
          // Cart selection is only a convenience; never block adding the item.
        }
      }
      if (error.response?.status === 401) {
        navigate('/account', {
          state: { from: `/product/${encodeURIComponent(product.sku)}` },
        })
        return
      }
      showNote('error', 'productCard.failed')
    } finally {
      pendingRef.current = false
      setPending(null)
    }
  }

  async function handleRemove() {
    if (pendingRef.current || locked || quantity < 1) return

    pendingRef.current = true
    setPending('remove')

    try {
      await deleteCartItem(product.sku)
      setQuantity(0)
    } catch {
      showNote('error', 'productCard.failed')
    } finally {
      pendingRef.current = false
      setPending(null)
    }
  }

  return (
    <article className="product-card" data-brand={shop}>

      {note && (
        <div
          className={`product-cart-toast product-cart-toast--${note.type} ds-result`}
          role={note.type === 'ok' ? 'status' : 'alert'}
        >
          <span className="product-cart-toast__icon">
            {note.type === 'ok' ? '✓' : '!'}
          </span>

          <span>{t(note.key)}</span>
          {note.type === 'error' ? (
            <button type="button" className="ds-hit" onClick={handleAddToCart}>
              {t('catalogState.retry')}
            </button>
          ) : null}
        </div>
      )}

      <div className="product-card__media">
        {detailsPath ? (
          <Link
            className="product-card__media-link"
            to={detailsPath}
            aria-label={product?.name || t('productCard.details')}
          >
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={product?.name || ''}
                className="product-card__image"
              />
            ) : (
              <div
                className="product-card__placeholder"
                aria-hidden="true"
              />
            )}
          </Link>
        ) : imageSrc ? (
          <img
            src={imageSrc}
            alt={product?.name || ''}
            className="product-card__image"
          />
        ) : (
          <div
            className="product-card__placeholder"
            aria-hidden="true"
          />
        )}

        <span
          className={
            available
              ? 'product-card__status product-card__status--available'
              : 'product-card__status product-card__status--unavailable'
          }
        >
          <span className="product-card__status-dot" aria-hidden="true" />
          {available ? t('productCard.available') : t('productCard.unavailable')}
        </span>

        {extras.discount && (
          <span className="ds-badge ds-badge--discount product-card__discount">
            {extras.discount}
          </span>
        )}

        {extras.stock && (
          <span className="ds-badge ds-badge--stock product-card__stock">
            {extras.stock}
          </span>
        )}
      </div>

      <div className="product-card__body">

        <h2 className="product-card__name">
          {detailsPath ? (
            <Link
              className="product-card__name-link"
              to={detailsPath}
            >
              {product?.name}
            </Link>
          ) : (
            product?.name
          )}
        </h2>

        {extras.spec && (
          <p className="product-card__spec">
            {extras.spec}
          </p>
        )}

        {extras.sizes.length > 0 && (
          <div
            className="product-card__sizes"
            role="group"
            aria-label={t('productCard.sizes')}
          >
            {extras.sizes.map((size) => (
              <button
                key={size.id}
                type="button"
                className={
                  selectedSize === size.id
                    ? 'ds-size is-selected'
                    : 'ds-size'
                }
                aria-pressed={selectedSize === size.id}
                onClick={() => setSelectedSize(size.id)}
              >
                {size.label}
              </button>
            ))}
          </div>
        )}

        <p className="product-card__prices">
          {extras.oldPrice && (
            <span className="product-card__old">
              {extras.oldPrice}
            </span>
          )}

          {salePrice && (
            <span className="product-card__price">
              {salePrice} {t('productCard.currency')}
            </span>
          )}
        </p>

        <div
          className="product-card__marks"
          aria-label={`${t('productCard.visa')} ${t('productCard.mastercard')}`}
        >
          <span className="ds-pay ds-pay--visa">
            {t('productCard.visa')}
          </span>

          <span className="ds-pay ds-pay--mastercard">
            <span
              className="ds-pay__circles"
              aria-hidden="true"
            >
              <span />
              <span />
            </span>

            {t('productCard.mastercard')}
          </span>
        </div>

        <div className="product-card__actions">
          {quantity === 0 ? (
            <>
            <button
              type="button"
              className="product-card__add-button"
              disabled={locked || pending !== null}
              onClick={handleAddToCart}
            >
              {pending === 'add' ? (
                <>
                  <span className="ds-btn__spinner" aria-hidden="true" />
                  {t('productCard.adding')}
                </>
              ) : (
                t('productCard.addToCart')
              )}
            </button>
            <div className="product-card__pay">
              <button
                type="button"
                className="ds-btn ds-btn--card"
                disabled={locked || pending !== null}
                onClick={() => handleAddToCart('card')}
              >
                {pending === 'add' ? t('productCard.adding') : t('productCard.card')}
              </button>
              <button
                type="button"
                className="ds-btn ds-btn--cash"
                disabled={locked || pending !== null}
                onClick={() => handleAddToCart('cash')}
              >
                {pending === 'add' ? t('productCard.adding') : t('productCard.cash')}
              </button>
            </div>
            </>
          ) : (
            <div className="product-card__in-cart">
              <span className="product-card__in-cart-label">
                {t('productCard.inCart')}
              </span>
              <button
                type="button"
                className="product-card__remove"
                disabled={pending !== null}
                onClick={handleRemove}
              >
                {pending === 'remove' ? (
                  <>
                    <span className="ds-btn__spinner" aria-hidden="true" />
                    {t('productCard.remove')}
                  </>
                ) : (
                  t('productCard.remove')
                )}
              </button>
            </div>
          )}

          {detailsPath ? (
            <Link className="ds-btn product-card__details" to={detailsPath}>
              {t('productCard.details')}
            </Link>
          ) : null}
          {onQuickView ? (
            <button
              type="button"
              className="product-card__quick-view"
              onClick={() => onQuickView(product)}
            >
              {quickViewLabel || t('productCard.details')}
            </button>
          ) : null}
        </div>

      </div>
    </article>
  )
}
