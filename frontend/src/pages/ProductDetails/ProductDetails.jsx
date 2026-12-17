import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import { api, AUTH_CHANGED_EVENT, mediaUrl } from '../../api/client'
import { CART_UPDATED_EVENT, getCart } from '../Cart/cart'
import {
  addProductToCart,
  formatProductPrice,
  productExtras,
} from '../../components/ProductCard/productCard'
import zoomIcon from '../../assets/product-details/zoom.svg'
import copyIcon from '../../assets/product-details/copy.svg'
import rulerIcon from '../../assets/product-details/ruler.svg'
import checkIcon from '../../assets/product-details/check.svg'
import heartIcon from '../../assets/product-details/heart.svg'
import heartFilledIcon from '../../assets/product-details/heart-filled.svg'
import shareIcon from '../../assets/product-details/share.svg'
import mailIcon from '../../assets/product-details/mail.svg'
import linkIcon from '../../assets/product-details/link.svg'
import pinIcon from '../../assets/product-details/pin.svg'
import truckIcon from '../../assets/product-details/truck.svg'
import packageIcon from '../../assets/product-details/package.svg'
import leafIcon from '../../assets/product-details/leaf.svg'
import washIcon from '../../assets/product-details/wash.svg'
import messageIcon from '../../assets/product-details/message.svg'
import makerLogo from '../../assets/product-details/maker-logo.png'
import Slider from '../../components/Slider/Slider.jsx'
import {
  FALLBACK_SIZES,
  discountLabel,
  galleryImages,
  moneyLabel,
  storePath,
  STUDIO,
} from './productDetails'

import './productDetails.css'
import Motifs from '../../design/Motifs.jsx'

function Icon({ src, width, height }) {
  return <img className="product-details__icon" src={src} width={width} height={height} alt="" />
}

function pageText(copy, key, fallback) {
  if (copy && Object.prototype.hasOwnProperty.call(copy, key)) {
    return String(copy[key] ?? '').trim()
  }
  return fallback
}

function panelLines(body) {
  return String(body || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export default function ProductDetails() {
  const { sku } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const pendingRef = useRef(false)
  const zoomRef = useRef(null)
  const guideRef = useRef(null)
  const addedRef = useRef(null)
  const shareRef = useRef(null)
  const copiedTimer = useRef(null)

  const [product, setProduct] = useState(null)
  const [imageIndex, setImageIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [pending, setPending] = useState(false)
  const [cartStatus, setCartStatus] = useState('idle')
  const [inCart, setInCart] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const [selectedSize, setSelectedSize] = useState('100')
  const [selectedColor, setSelectedColor] = useState('sage')
  const [wished, setWished] = useState(false)
  const [copied, setCopied] = useState('')
  const [shareOpen, setShareOpen] = useState(false)
  const [city, setCity] = useState('yerevan')
  const [zoomed, setZoomed] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [useStudio, setUseStudio] = useState(false)
  const [galleryPaused, setGalleryPaused] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadProduct() {
      setLoading(true)
      setMissing(false)
      setLoadFailed(false)
      setProduct(null)
      setImageIndex(0)
      setCartStatus('idle')
      setInCart(false)
      setJustAdded(false)
      setWished(false)
      setCopied('')
      setShareOpen(false)
      setUseStudio(false)

      try {
        const response = await api.get(
          `/api/catalog/products/${encodeURIComponent(sku)}/`,
        )
        if (cancelled) return
        setProduct(response.data)
      } catch (error) {
        if (cancelled) return
        if (error.response?.status === 404) setMissing(true)
        else setLoadFailed(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (sku) loadProduct()
    return () => {
      cancelled = true
    }
  }, [sku])

  const extras = productExtras(product)
  const sizeKey = extras.sizes.map((item) => item.id).join('|')
  const colorKey = extras.colors.map((item) => item.id).join('|')

  useEffect(() => {
    if (!extras.sizes.length) {
      setSelectedSize('100')
      return
    }
    const preset = extras.sizes.find((item) => item.selected)
    setSelectedSize(preset?.id || extras.sizes[0]?.id || '')
  }, [product, sizeKey])

  useEffect(() => {
    const colors = productExtras(product).colors
    setSelectedColor(colors[0]?.id || 'sage')
  }, [product, colorKey])

  useEffect(() => {
    const node = zoomRef.current
    if (!node) return
    if (zoomed && !node.open) node.showModal()
    if (!zoomed && node.open) node.close()
  }, [zoomed])

  useEffect(() => {
    const node = guideRef.current
    if (!node) return
    if (guideOpen && !node.open) node.showModal()
    if (!guideOpen && node.open) node.close()
  }, [guideOpen])

  useEffect(() => {
    const node = addedRef.current
    if (!node) return
    if (justAdded && !node.open) node.showModal()
    if (!justAdded && node.open) node.close()
  }, [justAdded])

  useEffect(() => {
    if (!shareOpen) return undefined

    function onPointerDown(event) {
      if (!shareRef.current?.contains(event.target)) setShareOpen(false)
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') setShareOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [shareOpen])

  useEffect(() => () => clearTimeout(copiedTimer.current), [])

  useEffect(() => {
    let ignore = false
    const request = { id: 0 }

    async function syncCart() {
      const id = ++request.id
      try {
        const cart = await getCart()
        if (ignore || id !== request.id) return
        const found = Array.isArray(cart.items) && cart.items.some((item) => item.sku === sku)
        setInCart(found)
        if (!found) setJustAdded(false)
      } catch (error) {
        if (ignore || id !== request.id) return
        if (error.response?.status === 401) {
          setInCart(false)
          setJustAdded(false)
        }
      }
    }

    if (sku) syncCart()
    window.addEventListener(CART_UPDATED_EVENT, syncCart)
    window.addEventListener(AUTH_CHANGED_EVENT, syncCart)
    return () => {
      ignore = true
      window.removeEventListener(CART_UPDATED_EVENT, syncCart)
      window.removeEventListener(AUTH_CHANGED_EVENT, syncCart)
    }
  }, [sku])

  async function purchase() {
    if (pendingRef.current || !product?.sku) return
    if (inCart) {
      setJustAdded(true)
      return
    }
    pendingRef.current = true
    setPending(true)
    setCartStatus('idle')
    try {
      await addProductToCart(product.sku)
      setInCart(true)
      setJustAdded(true)
      setCartStatus('added')
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/account', { state: { from: `/product/${encodeURIComponent(product.sku)}` } })
        return
      }
      setCartStatus('failed')
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  function markCopied(kind) {
    setCopied(kind)
    clearTimeout(copiedTimer.current)
    copiedTimer.current = setTimeout(() => setCopied(''), 2400)
  }

  async function copyText(value, kind) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value)
        markCopied(kind)
        return
      }
    } catch {
      // Fall through to the older copy path when the clipboard API is blocked.
    }

    const area = document.createElement('textarea')
    area.value = value
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.left = '-9999px'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    if (ok) markCopied(kind)
    else setCopied('')
  }

  function copySku() {
    copyText(product?.sku || '', 'sku')
  }

  function copyLink() {
    copyText(window.location.href, 'link')
  }

  const brand = product?.store === 'baby' || product?.store === 'textile'
    ? product.store
    : undefined
  const backTo = storePath(product?.store)
  const returnPath = `/product/${encodeURIComponent(sku || '')}`

  if (loading) {
    return (
      <main className="product-details page" aria-busy="true">
        <Motifs theme={brand} />
        <div className="product-details__inner">
          <p className="product-details__loading" role="status">{t('productDetails.loading')}</p>
          <div className="product-details__skeleton ds-skeleton" aria-hidden="true" />
        </div>
      </main>
    )
  }

  if (missing) {
    return (
      <main className="product-details page">
        <Motifs theme={brand} />
        <div className="product-details__message">
          <h1>{t('productDetails.notFound')}</h1>
          <p>{t('productDetails.notFoundText')}</p>
          <Link to="/" className="vt-button">{t('productDetails.home')}</Link>
        </div>
      </main>
    )
  }

  if (loadFailed || !product) {
    return (
      <main className="product-details page">
        <Motifs theme={brand} />
        <div className="product-details__message">
          <h1>{t('productDetails.loadErrorTitle')}</h1>
          <p>{t('productDetails.loadError')}</p>
          <button className="vt-button" type="button" onClick={() => window.location.reload()}>
            {t('productDetails.retry')}
          </button>
        </div>
      </main>
    )
  }

  const catalogImages = galleryImages(product)
  const images = catalogImages
  const activeIndex = Math.min(imageIndex, Math.max(images.length - 1, 0))
  const active = images[activeIndex]
  const photoSrc = active?.url ? mediaUrl(active.url) : ''
  const many = images.length > 1
  const price = formatProductPrice(product.price)
  const previous = extras.oldPrice
  const discount = extras.discount
  const stock = extras.stock
  const copy = product.copy && typeof product.copy === 'object' ? product.copy : {}
  const panels = Array.isArray(product.panels) ? product.panels : []
  const sizes = Array.isArray(product.sizes)
    ? extras.sizes
    : FALLBACK_SIZES.map((item) => ({ id: item.id, label: t(item.labelKey) }))
  const showSizeGuide = product.show_size_guide !== false
  const colors = extras.colors.length
    ? extras.colors
    : [{ id: 'sage', label: pageText(copy, 'color_name', t('productDetails.colorName')) }]
  const selected = sizes.find((item) => item.id === selectedSize) || sizes[0]
  const summary = product.description || t('productDetails.summaryFallback')
  const storyTitle = pageText(
    copy,
    'story_title',
    product.store === 'baby' ? t('productDetails.storyTitle') : t('productDetails.storyTitleTextile'),
  )
  const storeName = product.store === 'baby'
    ? t('productDetails.storeBaby')
    : t('productDetails.storeTextile')
  const categoryHref = product.category?.slug
    ? `${backTo}?category=${encodeURIComponent(product.category.slug)}`
    : backTo
  const pageUrl = window.location.href
  const mailHref = `mailto:?subject=${encodeURIComponent(product.name || '')}&body=${encodeURIComponent(pageUrl)}`
  const messageHref = `sms:?&body=${encodeURIComponent(`${product.name || ''} ${pageUrl}`)}`
  const toastDetail = [product.name, t('productDetails.colorShort'), selected?.label]
    .filter(Boolean)
    .join(' · ')

  return (
    <main className="product-details page" data-brand={brand}>
      <Motifs theme={brand} />
      <div className="product-details__inner">
        <nav className="product-details__crumbs" aria-label={t('productDetails.breadcrumbs')}>
          <Link to={backTo}>{t('productDetails.home')}</Link>
          {product.category?.name ? (
            <>
              <span aria-hidden="true">/</span>
              <Link to={categoryHref}>{product.category.name}</Link>
            </>
          ) : null}
          <span aria-hidden="true">/</span>
          <span>{product.name}</span>
        </nav>

        <div className="product-details__overview">
          <section
            className="product-details__gallery"
            aria-label={t('productDetails.gallery')}
            onMouseEnter={() => setGalleryPaused(true)}
            onMouseLeave={() => setGalleryPaused(false)}
            onFocus={() => setGalleryPaused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setGalleryPaused(false)
            }}
          >
            <div className="product-details__stage">
              {images.length === 0 ? (
                <div className="product-details__placeholder">{storeName}</div>
              ) : (
                <Slider
                  className="product-details__slider"
                  label={t('productDetails.gallery')}
                  index={activeIndex}
                  onIndexChange={setImageIndex}
                  autoplay
                  loop
                  dots={false}
                  paused={galleryPaused || zoomed || guideOpen || justAdded}
                >
                  {images.map((image, index) => (
                    <img
                      key={`${image.url}-${index === activeIndex ? 'current' : 'idle'}`}
                      className={
                        index === activeIndex
                          ? 'product-details__photo ds-swap'
                          : 'product-details__photo'
                      }
                      src={mediaUrl(image.url)}
                      alt={image.alt || product.name || ''}
                    />
                  ))}
                </Slider>
              )}
              <span className="product-details__collection">{pageText(copy, 'gallery_badge', t('productDetails.collection'))}</span>
              {many ? (
                <span className="product-details__count">
                  {t('productDetails.imageCount', {
                    current: activeIndex + 1,
                    total: images.length,
                  })}
                </span>
              ) : null}
              {photoSrc ? (
                <button
                  type="button"
                  className="product-details__zoom ds-hit"
                  aria-label={t('productDetails.zoom')}
                  onClick={() => setZoomed(true)}
                >
                  <Icon src={zoomIcon} width={20} height={20} />
                </button>
              ) : null}
            </div>

            {many ? (
              <div className="product-details__thumbs">
                {images.map((image, index) => (
                  <button
                    type="button"
                    key={`${image.thumb}-${index}`}
                    className={
                      index === activeIndex
                        ? 'product-details__thumb ds-hit is-active'
                        : 'product-details__thumb ds-hit'
                    }
                    onClick={() => setImageIndex(index)}
                    aria-label={t('productDetails.showImage', { index: index + 1 })}
                    aria-pressed={index === activeIndex}
                  >
                    <img src={mediaUrl(image.thumb)} alt="" />
                  </button>
                ))}
                <p className="product-details__note">
                  <span>{pageText(copy, 'gallery_note', t('productDetails.galleryNote'))}</span>
                  <small>{pageText(copy, 'gallery_caption', t('productDetails.galleryCaption'))}</small>
                </p>
              </div>
            ) : null}
          </section>

          <section className="product-details__purchase">
            <div className="product-details__intro">
              <div className="product-details__meta">
                <p className="product-details__eyebrow">{pageText(copy, 'eyebrow', t('productDetails.collection'))}</p>
                <div className="product-details__sku-wrap">
                  <button type="button" className="product-details__sku" onClick={copySku}>
                    <span>
                      {t('productDetails.sku')}: {product.sku}
                    </span>
                    <Icon src={copyIcon} width={14} height={14} />
                    <span className="product-details__sr">{t('productDetails.copySku')}</span>
                  </button>
                  {copied === 'sku' ? (
                    <span className="product-details__copied" role="status">{t('productDetails.copied')}</span>
                  ) : null}
                </div>
              </div>
              <h1>{product.name}</h1>
              <p className="product-details__summary">{summary}</p>
            </div>

            <div className="product-details__price-row">
              <p className="product-details__prices">
                {price ? (
                  <span className="product-details__price">
                    {price} {t('productDetails.dram')}
                  </span>
                ) : null}
                {previous ? (
                  <span className="product-details__old">
                    {previous} {t('productDetails.dram')}
                  </span>
                ) : null}
                {discount ? <span className="product-details__discount">{discount}</span> : null}
              </p>
              {stock ? <span className="product-details__stock">{stock}</span> : null}
            </div>

            <hr className="product-details__rule" />

            {(sizes.length > 0 || colors.length > 0) && (
            <div className="product-details__options">
              {sizes.length > 0 && (
              <div>
                <div className="product-details__option-head">
                  <h2>{pageText(copy, 'size_heading', t('productDetails.size'))}</h2>
                  {showSizeGuide ? (
                    <button type="button" className="product-details__guide" onClick={() => setGuideOpen(true)}>
                      <Icon src={rulerIcon} width={14} height={14} />
                      {pageText(copy, 'size_guide_label', t('productDetails.sizeGuide'))}
                    </button>
                  ) : null}
                </div>
                <div className="product-details__sizes" role="group" aria-label={t('productDetails.size')}>
                  {sizes.map((size) => (
                    <button
                      key={size.id}
                      type="button"
                      className={selectedSize === size.id ? 'is-selected' : undefined}
                      aria-pressed={selectedSize === size.id}
                      onClick={() => setSelectedSize(size.id)}
                    >
                      {size.label}
                      {selectedSize === size.id ? <Icon src={checkIcon} width={14} height={14} /> : null}
                    </button>
                  ))}
                </div>
              </div>
              )}

              {colors.length > 0 && (
              <div className="product-details__color">
                <h2>{pageText(copy, 'color_heading', t('productDetails.color'))}</h2>
                {colors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    className={
                      selectedColor === color.id
                        ? 'product-details__swatch is-selected'
                        : 'product-details__swatch'
                    }
                    aria-pressed={selectedColor === color.id}
                    onClick={() => setSelectedColor(color.id)}
                  >
                    <span className="product-details__dot" aria-hidden="true" />
                    {color.label}
                  </button>
                ))}
              </div>
              )}
            </div>
            )}

            <div className="product-details__buy">
              <button
                type="button"
                className={[
                  'product-details__cart',
                  pending ? 'is-loading' : '',
                  inCart ? 'is-added' : '',
                ].filter(Boolean).join(' ')}
                onClick={purchase}
                disabled={pending}
                aria-busy={pending || undefined}
              >
                <span className="product-details__bag" aria-hidden="true" />
                <span>
                  {pending
                    ? t('productDetails.adding')
                    : inCart
                      ? t('productDetails.inCart')
                      : pageText(copy, 'add_to_cart', t('productDetails.addToCart'))}
                </span>
                {price && !pending ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {price} {t('productDetails.dram')}
                    </span>
                  </>
                ) : null}
              </button>
              <div className="product-details__pay">
                <button
                  type="button"
                  className="ds-btn ds-btn--card"
                  onClick={purchase}
                  disabled={pending}
                >
                  {pending ? t('productDetails.adding') : pageText(copy, 'card_label', t('productCard.card'))}
                </button>
                <button
                  type="button"
                  className="ds-btn ds-btn--cash"
                  onClick={purchase}
                  disabled={pending}
                >
                  {pending ? t('productDetails.adding') : pageText(copy, 'cash_label', t('productCard.cash'))}
                </button>
              </div>
              <div className="product-details__secondary">
                <button
                  type="button"
                  className={wished ? 'is-on' : undefined}
                  aria-pressed={wished}
                  onClick={() => setWished((value) => !value)}
                >
                  <Icon src={wished ? heartFilledIcon : heartIcon} width={16} height={16} />
                  {wished ? t('productDetails.wishlisted') : pageText(copy, 'wishlist_label', t('productDetails.wishlist'))}
                </button>
                <div className="product-details__share" ref={shareRef}>
                  <button
                    type="button"
                    aria-expanded={shareOpen}
                    aria-controls="product-share-panel"
                    onClick={() => setShareOpen((value) => !value)}
                  >
                    <Icon src={shareIcon} width={16} height={16} />
                    {pageText(copy, 'share_label', t('productDetails.share'))}
                  </button>
                  {shareOpen ? (
                    <div
                      id="product-share-panel"
                      className="product-details__share-panel"
                      role="dialog"
                      aria-label={t('productDetails.share')}
                    >
                      <p>{t('productDetails.share')}</p>
                      <div className="product-details__share-channels">
                        <a href={mailHref}>
                          <span>
                            <Icon src={mailIcon} width={18} height={18} />
                          </span>
                          {t('productDetails.shareEmail')}
                        </a>
                        <a href={messageHref}>
                          <span>
                            <Icon src={messageIcon} width={18} height={18} />
                          </span>
                          {t('productDetails.shareMessage')}
                        </a>
                        <button type="button" onClick={copyLink}>
                          <span>
                            <Icon src={linkIcon} width={18} height={18} />
                          </span>
                          {t('productDetails.shareCopy')}
                        </button>
                      </div>
                      {copied === 'link' ? (
                        <span className="product-details__copied" role="status">{t('productDetails.copied')}</span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="product-details__delivery">
              <div>
                <Icon src={pinIcon} width={16} height={16} />
                <p>
                  {city === 'yerevan'
                    ? pageText(copy, 'delivery_city', t('productDetails.deliveryCity'))
                    : t('productDetails.deliveryRegions')}
                </p>
                <button type="button" onClick={() => setCity((value) => (value === 'yerevan' ? 'regions' : 'yerevan'))}>
                  {pageText(copy, 'delivery_change', t('productDetails.changeCity'))}
                </button>
              </div>
              <div>
                <Icon src={truckIcon} width={16} height={16} />
                <p>{pageText(copy, 'delivery_time', t('productDetails.deliveryTime'))}</p>
              </div>
            </div>

            {product.store === 'baby' ? (
              <p className="product-details__reassure">
                <Icon src={packageIcon} width={14} height={14} />
                <span>{pageText(copy, 'reassurance', t('productDetails.reassurance'))}</span>
              </p>
            ) : null}

            {cartStatus === 'added' && (
              <p className="product-details__status ds-result" role="status">
                {t('productCard.added')}
              </p>
            )}
            {cartStatus === 'signIn' && (
              <p className="product-details__status product-details__status--error ds-result" role="alert">
                {t('productCard.signIn')} {t('productCard.signInNeed')}{' '}
                <Link to="/account" state={{ from: returnPath }}>{t('accountLink')}</Link>
              </p>
            )}
            {cartStatus === 'failed' && (
              <p className="product-details__status product-details__status--error ds-result" role="alert">
                {t('productCard.failed')}{' '}
                <button type="button" className="ds-hit" onClick={purchase}>
                  {t('productDetails.retry')}
                </button>
              </p>
            )}
          </section>
        </div>

        <section className="product-details__about" aria-labelledby="product-about-title">
          <div className="product-details__about-head">
            <h2 id="product-about-title">{pageText(copy, 'about_title', t('productDetails.about'))}</h2>
            <p>{pageText(copy, 'philosophy', t('productDetails.philosophy'))}</p>
          </div>
          <div className="product-details__about-grid">
            <div className="product-details__story">
              <h3>{storyTitle}</h3>
              <p>{product.description || t('productDetails.summaryFallback')}</p>
            </div>
            {panels.map((panel, index) => (
              <article className="product-details__detail" key={panel.id}>
                <h3>
                  {index === 0 ? <Icon src={leafIcon} width={21} height={21} /> : null}
                  {index === 1 ? <Icon src={washIcon} width={21} height={21} /> : null}
                  {panel.title}
                </h3>
                {panel.highlight ? <p className="product-details__highlight">{panel.highlight}</p> : null}
                {panelLines(panel.body).map((line) => <p key={line}>{line}</p>)}
              </article>
            ))}
          </div>
          {(product.show_maker !== false || product.show_help !== false) && (
          <div className="product-details__maker">
            {product.show_maker !== false ? (
            <div>
              <img className="product-details__logo" src={makerLogo} width={68} height={51} alt="" />
              <div>
                <strong>{pageText(copy, 'maker_title', t('productDetails.makerTitle'))}</strong>
                <p>{pageText(copy, 'maker_text', t('productDetails.makerText'))}</p>
              </div>
            </div>
            ) : <div />}
            {product.show_help !== false ? (
            <a className="product-details__help" href={`mailto:${pageText(copy, 'help_email', t('productDetails.helpEmail'))}`}>
              <span className="product-details__help-mark">
                <Icon src={messageIcon} width={24} height={24} />
              </span>
              <span>
                <strong>{pageText(copy, 'help_title', t('productDetails.helpTitle'))}</strong>
                <small>{pageText(copy, 'help_email', t('productDetails.helpEmail'))}</small>
              </span>
            </a>
            ) : null}
          </div>
          )}
        </section>
      </div>

      <dialog
        ref={addedRef}
        className="product-details__dialog product-details__dialog--added"
        onClose={() => setJustAdded(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setJustAdded(false)
        }}
      >
        <div className="product-details__added ds-result">
          <div className="product-details__added-head">
            <h2>
              <Icon src={checkIcon} width={16} height={16} />
              {t('productDetails.addedToast')}
            </h2>
            <button type="button" onClick={() => setJustAdded(false)}>
              {t('productDetails.close')}
            </button>
          </div>
          <div className="product-details__added-item">
            {photoSrc ? (
              <img src={photoSrc} alt={product.name || ''} />
            ) : (
              <span>{storeName}</span>
            )}
            <div>
              <strong>{product.name}</strong>
              <p>{toastDetail}</p>
              {price ? (
                <p>
                  {price} {t('productDetails.dram')}
                </p>
              ) : null}
            </div>
          </div>
          <div className="product-details__added-actions">
            <button type="button" onClick={() => setJustAdded(false)}>
              {t('continueShopping')}
            </button>
            <Link to="/cart">{t('productDetails.openCart')}</Link>
          </div>
        </div>
      </dialog>

      <dialog
        ref={zoomRef}
        className="product-details__dialog"
        onClose={() => setZoomed(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setZoomed(false)
        }}
      >
        <button type="button" onClick={() => setZoomed(false)}>{t('productDetails.close')}</button>
        {photoSrc ? <img src={photoSrc} alt={active?.alt || product.name || ''} /> : null}
      </dialog>

      <dialog
        ref={guideRef}
        className="product-details__dialog product-details__dialog--text"
        onClose={() => setGuideOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setGuideOpen(false)
        }}
      >
        <h2>{pageText(copy, 'size_guide_title', t('productDetails.sizeGuideTitle'))}</h2>
        <p>{pageText(copy, 'size_guide_text', t('productDetails.sizeGuideText'))}</p>
        <button type="button" onClick={() => setGuideOpen(false)}>{t('productDetails.close')}</button>
      </dialog>
    </main>
  )
}
