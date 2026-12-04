import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api } from '../../api/client.js'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'
import Slider from '../../components/Slider/Slider.jsx'
import CatalogState from '../../components/CatalogState/CatalogState.jsx'
import {
  addProductToCart,
  productImageSrc,
} from '../../components/ProductCard/productCard.js'
import {
  ASSURANCE_KEYS,
  CARE_STEP_KEYS,
  STORE_KEY,
  createBabyFallbackCategories,
  createBabyFallbackProducts,
  fetchBabyCatalog,
  filterBabyProducts,
} from './baby.js'
import './baby.css'

const HERO_IMAGE = '/baby/hero.png'
const STORY_IMAGE = '/baby/story.png'
const CATEGORY_IMAGES = [
  '/baby/category-1.png',
  '/baby/category-2.png',
  '/baby/category-3.png',
  '/baby/category-4.png',
  '/baby/category-5.png',
]

function formatAmd(price, language) {
  const locale = language === 'am' ? 'hy-AM' : `${language || 'en'}-AM`
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'AMD',
    maximumFractionDigits: 0,
  }).format(Number(price))
}

function BabyPreviewProductCard({
  product,
  t,
  language,
  isAdded,
  onAdd,
  onQuickView,
}) {
  return (
    <article className="product-card baby-preview-product" data-brand={STORE_KEY}>
      <div className="product-card__media baby-preview-product__media">
        <button
          type="button"
          className="baby-preview-product__image-button"
          onClick={() => onQuickView(product)}
          aria-label={`${t('baby.quickView')}: ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-card__image"
            loading="lazy"
          />
        </button>
        <span className="baby-preview-product__tag">{product.category.name}</span>
      </div>
      <div className="product-card__body">
        <span className="baby-preview-product__category">{product.category.name}</span>
        <h3 className="product-card__name">{product.name}</h3>
        <p className="baby-preview-product__description">{product.description}</p>
        <p className="product-card__prices">
          <span className="product-card__price">{formatAmd(product.price, language)}</span>
        </p>
        <div className="product-card__actions">
          <button
            type="button"
            className="product-card__add-button"
            onClick={() => onAdd(product)}
            aria-pressed={isAdded}
            disabled={isAdded}
          >
            {isAdded
              ? t('baby.fallbackProducts.addedToPreview')
              : t('baby.addToCart')}
          </button>
          <button
            type="button"
            className="product-card__quick-view baby-preview-product__quick-view"
            onClick={() => onQuickView(product)}
          >
            {t('baby.quickView')}
          </button>
        </div>
      </div>
    </article>
  )
}

function BabyQuickView({ product, t, language, status, busy, onClose, onAdd }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!product) return undefined

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
        return
      }

      if (event.key === 'Tab') {
        const focusable = document.querySelectorAll(
          '.baby-quick-view button:not(:disabled)',
        )
        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    }
  }, [product, onClose])

  if (!product) return null

  const image = productImageSrc(product.image)
  const categoryName =
    typeof product.category === 'object'
      ? product.category?.name
      : product.category

  return createPortal(
    <div
      className="baby-quick-view__backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="baby-quick-view"
        role="dialog"
        aria-modal="true"
        aria-labelledby="baby-quick-view-title"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="baby-quick-view__close"
          aria-label={t('baby.quickViewClose')}
          onClick={onClose}
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="baby-quick-view__media">
          {image ? <img src={image} alt={product.name || ''} /> : null}
        </div>
        <div className="baby-quick-view__content">
          {categoryName ? (
            <span className="baby-preview-product__category">{categoryName}</span>
          ) : null}
          <h2 id="baby-quick-view-title">{product.name}</h2>
          {product.description ? <p>{product.description}</p> : null}
          {Number.isFinite(Number(product.price)) ? (
            <p className="baby-quick-view__price">
              {formatAmd(product.price, language)}
            </p>
          ) : null}
          <button
            type="button"
            className="baby-btn baby-btn--primary baby-quick-view__add"
            disabled={
              busy ||
              (!product.isFallback && !product.sku) ||
              status === 'success'
            }
            onClick={() => onAdd(product)}
          >
            {busy
              ? t('baby.cartAdding')
              : status === 'success'
                ? t('baby.cartSuccess')
                : t('baby.addToCart')}
          </button>
          {status && status !== 'success' ? (
            <p className="baby-quick-view__status" role="alert">
              {t(status === 'signIn' ? 'baby.cartSignIn' : 'baby.cartError')}
            </p>
          ) : null}
          {status === 'success' ? (
            <p className="baby-quick-view__status" role="status">
              {t(
                product.isFallback
                  ? 'baby.fallbackProducts.addedNotice'
                  : 'baby.cartSuccess',
              )}
            </p>
          ) : null}
        </div>
      </section>
    </div>,
    document.body,
  )
}

function liveCategories(categories, products, t) {
  const source = categories.length
    ? categories
    : products.reduce((items, product) => {
        const category = product.category
        const slug = typeof category === 'string' ? category : category?.slug
        const name = typeof category === 'object' ? category?.name : category
        if (slug && name && !items.some((item) => item.slug === slug)) {
          items.push({ slug, name })
        }
        return items
      }, [])

  if (!source.length) return createBabyFallbackCategories(t)

  return source.map((category, index) => ({
    ...category,
    slug: category.slug || String(category.id),
    name: category.name || t('baby.categories.all'),
    image: category.image || CATEGORY_IMAGES[index % CATEGORY_IMAGES.length],
  }))
}
const ASSURANCE_ORDER = ['cotton', 'wash', 'delivery']

function scrollToId(id) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({
    behavior: reduced ? 'auto' : 'smooth',
    block: 'start',
  })
}

function Photo({ src, alt = '', eager = false }) {
  return (
    <img
      className="baby-photo__img"
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={(e) => {
        e.currentTarget.style.visibility = 'hidden'
      }}
    />
  )
}

const ICON_PROPS = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

function AssuranceIcon({ id }) {
  if (id === 'delivery') {
    return (
      <svg {...ICON_PROPS}>
        <path d="M3 7h11v9H3z" />
        <path d="M14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="18" r="1.8" />
        <circle cx="17" cy="18" r="1.8" />
      </svg>
    )
  }
  if (id === 'wash') {
    return (
      <svg {...ICON_PROPS}>
        <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    )
  }
  return (
    <svg {...ICON_PROPS}>
      <path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14z" />
      <path d="M5 19l8-8" />
    </svg>
  )
}

function SparkIcon() {
  return (
    <svg {...ICON_PROPS} width={14} height={14}>
      <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
    </svg>
  )
}

export default function Baby() {
  const { t, i18n } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestRef = useRef(0)

  const [categories, setCategories] = useState(() => createBabyFallbackCategories(t))
  const [products, setProducts] = useState(() => createBabyFallbackProducts(t))
  const [isRefreshing, setIsRefreshing] = useState(true)
  const [usingFallback, setUsingFallback] = useState(true)
  const [showCare, setShowCare] = useState(true)
  const [previewBag, setPreviewBag] = useState(() => new Set())
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [quickViewStatus, setQuickViewStatus] = useState('')
  const [quickViewBusy, setQuickViewBusy] = useState(false)
  const catSliderRef = useRef(null)
  const prodSliderRef = useRef(null)

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [showCare, setShowCare] = useState(true)
  const [swapKey, setSwapKey] = useState(0)
  const [cartStatusBySku, setCartStatusBySku] = useState({})

  const activeCategory = searchParams.get('category') || ''
  const activeQuery = searchParams.get('q') || ''
  const language = i18n.resolvedLanguage || i18n.language
  const displayCategories = useMemo(
    () => (usingFallback ? createBabyFallbackCategories(t) : categories),
    [categories, t, usingFallback],
  )
  const displayProducts = useMemo(
    () => (usingFallback ? createBabyFallbackProducts(t) : products),
    [products, t, usingFallback],
  )

  const loadCatalog = useCallback(async () => {
    const requestId = ++requestRef.current
    const translate = i18n.getFixedT(language)
    setIsRefreshing(true)

    try {
      const data = await fetchBabyCatalog()

      if (requestId !== requestRef.current) return

      if (data.products.length) {
        setCategories(liveCategories(data.categories, data.products, translate))
        setProducts(data.products)
        setUsingFallback(false)
      } else {
        setCategories(createBabyFallbackCategories(translate))
        setProducts(createBabyFallbackProducts(translate))
        setUsingFallback(true)
      }
      setCategories(data.categories || [])
      setProducts(data.products || [])
    } catch {
      if (requestId === requestRef.current) {
        setCategories(createBabyFallbackCategories(translate))
        setProducts(createBabyFallbackProducts(translate))
        setUsingFallback(true)
      }
    } finally {
      if (requestId === requestRef.current) setIsRefreshing(false)
    }
  }, [i18n, language])

  useEffect(() => {
    loadCatalog()
    return () => {
      requestRef.current += 1
    }
  }, [loadCatalog, i18n.language])

  useEffect(() => {
    if (
      !activeCategory ||
      displayCategories.some((category) => category.slug === activeCategory)
    ) {
      return
    }

    const next = new URLSearchParams(searchParams)
    next.delete('category')
    setSearchParams(next, { replace: true })
  }, [activeCategory, displayCategories, searchParams, setSearchParams])

  const filteredProducts = useMemo(
    () =>
      filterBabyProducts(displayProducts, {
        category: activeCategory,
        q: activeQuery,
      }),
    [displayProducts, activeCategory, activeQuery],
  )

  const orderedAssurances = useMemo(
    () =>
      [...ASSURANCE_KEYS].sort(
        (a, b) => ASSURANCE_ORDER.indexOf(a.id) - ASSURANCE_ORDER.indexOf(b.id),
      ),
    [],
  )

  function slideTrack(ref, dir) {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const step = Math.max(240, Math.round(el.clientWidth * 0.75))
    el.scrollBy({
      left: dir * step,
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  function writeCategory(slug) {
    const next = new URLSearchParams(searchParams)
    if (!slug || slug === activeCategory) next.delete('category')
    else next.set('category', slug)
    setSearchParams(next)
    setSwapKey((k) => k + 1)
    scrollToId('baby-collection')
  }

  function clearFilters() {
    const next = new URLSearchParams(searchParams)
    next.delete('category')
    next.delete('q')
    setSearchParams(next)
    setSwapKey((k) => k + 1)
  }

  function scrollToCollection() {
    scrollToId('baby-collection')
  }

  async function handleAddToCart(product) {
    const sku = product.sku
    setCartStatusBySku((prev) => ({ ...prev, [sku]: 'loading' }))
    try {
      await api.post('/api/cart/items/', { sku, qty: 1 })
      setCartStatusBySku((prev) => ({ ...prev, [sku]: 'added' }))
    } catch (err) {
      const status = err?.response?.status ?? err?.status
      if (status === 401) {
        setCartStatusBySku((prev) => ({ ...prev, [sku]: 'auth' }))
      } else {
        setCartStatusBySku((prev) => ({ ...prev, [sku]: 'idle' }))
      }
    }
  }

  const hasFilters = Boolean(activeCategory || activeQuery)
  const activeCategoryName =
    displayCategories.find((category) => category.slug === activeCategory)?.name ||
    activeCategory
  const visibleQuickViewProduct =
    quickViewProduct?.isFallback
      ? displayProducts.find((product) => product.id === quickViewProduct.id) ||
        quickViewProduct
      : quickViewProduct

  const addFallbackProduct = useCallback((product) => {
    setPreviewBag((current) => new Set(current).add(product.id))
  }, [])

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null)
    setQuickViewStatus('')
    setQuickViewBusy(false)
  }, [])

  const openQuickView = useCallback((product) => {
    setQuickViewProduct(product)
    setQuickViewStatus('')
  }, [])

  async function addQuickViewProduct(product) {
    if (product.isFallback) {
      addFallbackProduct(product)
      setQuickViewStatus('success')
      return
    }

    if (!product.sku || quickViewBusy) return

    setQuickViewBusy(true)
    setQuickViewStatus('')
    try {
      await addProductToCart(product.sku)
      setQuickViewStatus('success')
    } catch (error) {
      setQuickViewStatus(error?.response?.status === 401 ? 'signIn' : 'error')
    } finally {
      setQuickViewBusy(false)
    }
  }

  return (
    <main className="baby-page" data-brand={STORE_KEY}>
      {/* 1. Hero */}
      <section className="baby-section baby-hero ds-reveal">
        <div className="baby-container baby-hero__grid">
          <div className="baby-hero__text">
            <span className="baby-eyebrow">
              <SparkIcon />
              {t('baby.editorial.eyebrow')}
            </span>
            <h1 className="baby-hero__title">{t('baby.editorial.title')}</h1>
            <p className="baby-hero__description">{t('baby.editorial.description')}</p>
            <button
              type="button"
              className="baby-btn baby-btn--primary ds-hit"
              onClick={scrollToCollection}
            >
              {t('baby.editorial.cta')}
            </button>
            <p className="baby-hero__trust">
              {t('baby.editorial.trust', {
                defaultValue: '100% Hypoallergenic Cotton · Gentle on Delicate Skin',
              })}
            </p>
          </div>
          <div className="baby-photo baby-hero__media">
            <Photo src={HERO_IMAGE} alt={t('baby.editorial.mediaAlt')} eager />
          </div>
        </div>

        <div className="baby-container baby-assurances">
          {orderedAssurances.map((item) => (
            <div key={item.id} className="baby-assurance" title={t(item.textKey)}>
              <AssuranceIcon id={item.id} />
              <span>{t(item.titleKey)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="baby-section baby-categories ds-reveal">
        <div className="baby-container">
          <div className="baby-section-head">
            <div>
              <h2 className="baby-section-title">{t('baby.categories.heading')}</h2>
              <p className="baby-section-subtitle">{t('baby.categories.subheading')}</p>
            </div>
            <div className="baby-slider-nav">
              <button
                type="button"
                className="baby-slider-btn ds-hit"
                aria-label={t('baby.slider.prev', { defaultValue: 'Previous' })}
                onClick={() => slideTrack(catSliderRef, -1)}
              >
                ‹
              </button>
              <button
                type="button"
                className="baby-slider-btn ds-hit"
                aria-label={t('baby.slider.next', { defaultValue: 'Next' })}
                onClick={() => slideTrack(catSliderRef, 1)}
              >
                ›
              </button>
            </div>
          </div>
          <div className="baby-category-grid">
            {displayCategories.map((category, index) => (

          <div ref={catSliderRef} className="baby-slider-track baby-category-grid">
          <Slider
            className="baby-category-slider"
            label={t('baby.categories.heading')}
            visible={5}
            visibleNarrow={2}
            gap="20px"
            autoplay
            loop
            controls="bar"
          >
            {categories.map((category, index) => (
              <button
                key={category.slug}
                type="button"
                className={`baby-category ds-hit ${activeCategory === category.slug ? 'is-active' : ''}`}
                onClick={() => writeCategory(category.slug)}
                aria-pressed={activeCategory === category.slug}
              >
                <span className="baby-photo baby-category__media">
                  <Photo
                    src={category.image || CATEGORY_IMAGES[index % CATEGORY_IMAGES.length]}
                    alt=""
                  />
                </span>
                <span className="baby-category__label">{category.name}</span>
              </button>
            ))}
          </Slider>
          </div>
        </div>
      </section>

      <section id="baby-collection" className="baby-section baby-collection ds-reveal">
        <div className="baby-container">
          <div className="baby-section-head">
            <div>
              <span className="baby-eyebrow">
                {t('baby.collection.eyebrow', { defaultValue: "Parents' most loved" })}
              </span>
              <h2 className="baby-section-title">{t('baby.collection.heading')}</h2>
              <p className="baby-section-subtitle">
                {t('baby.collection.count', { count: filteredProducts.length })}
              </p>
              {usingFallback ? (
                <p className="baby-collection__source-note">
                  {t('baby.fallbackProducts.previewNotice')}
                  <button
                    type="button"
                    className="baby-collection__retry"
                    onClick={loadCatalog}
                    disabled={isRefreshing}
                  >
                    {isRefreshing ? t('common.loading') : t('catalogState.retry')}
                  </button>
                </p>
              ) : null}
              {previewBag.size ? (
                <p className="baby-collection__bag-count" role="status">
                  {t('baby.collection.previewBasket', { count: previewBag.size })}
                </p>
              ) : null}
            </div>
            {hasFilters && (
              <div className="baby-filters">
                {activeCategory && (
                  <span className="baby-chip">
                    {t('baby.collection.categoryLabel')}: {activeCategoryName}
                  </span>
                )}
                {activeQuery && (
                  <span className="baby-chip">
                    {t('baby.collection.searchLabel')}: {activeQuery}
                  </span>
                )}
                <button type="button" className="baby-btn baby-btn--ghost" onClick={clearFilters}>

            <div className="baby-filters">
              {activeCategory && (
                <span className="baby-chip ds-hit">
                  {t('baby.collection.categoryLabel')}: {activeCategory}
                </span>
              )}
              {activeQuery && (
                <span className="baby-chip ds-hit">
                  {t('baby.collection.searchLabel')}: {activeQuery}
                </span>
              )}
              {hasFilters && (
                <button
                  type="button"
                  className="baby-btn baby-btn--ghost ds-hit"
                  onClick={clearFilters}
                >
                  {t('baby.collection.resetFilters')}
                </button>
              )}
              {!loading && !error && filteredProducts.length > 0 && (
                <div className="baby-slider-nav">
                  <button
                    type="button"
                    className="baby-slider-btn ds-hit"
                    aria-label={t('baby.slider.prev', { defaultValue: 'Previous' })}
                    onClick={() => slideTrack(prodSliderRef, -1)}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="baby-slider-btn ds-hit"
                    aria-label={t('baby.slider.next', { defaultValue: 'Next' })}
                    onClick={() => slideTrack(prodSliderRef, 1)}
                  >
                    ›
                  </button>
                </div>
              )}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <CatalogState state="empty" brand={STORE_KEY} onReset={clearFilters} />
          ) : (
            <>
            <div
              key={swapKey}
              ref={prodSliderRef}
              className="baby-slider-track baby-product-grid ds-swap"
            >
              {filteredProducts.map((product) => {
                const st = cartStatusBySku[product.sku] || 'idle'
                return (
                  <div key={product.sku} className="baby-product-slide">
                    <ProductCard product={product} brand={STORE_KEY} />
                    <div className="baby-card-cart">
                      <button
                        type="button"
                        className="baby-btn baby-btn--primary ds-hit"
                        disabled={st === 'loading'}
                        onClick={() => handleAddToCart(product)}
                      >
                        {st === 'loading'
                          ? t('baby.cart.adding', { defaultValue: 'Adding...' })
                          : st === 'added'
                            ? t('baby.cart.addedLabel', { defaultValue: 'Added' })
                            : t('baby.cart.add', { defaultValue: 'Add to cart' })}
                      </button>
                      {st === 'added' && (
                        <p className="baby-card-notice baby-card-notice--ok" role="status">
                          {t('baby.cart.success', { defaultValue: 'Added to cart.' })}
                        </p>
                      )}
                      {st === 'auth' && (
                        <p className="baby-card-notice baby-card-notice--warn" role="alert">
                          {t('baby.cart.signInRequired', {
                            defaultValue: 'Sign in is required.',
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
            <Slider
              key={`${activeCategory}|${activeQuery}`}
              className="baby-product-slider"
              label={t('baby.collection.heading')}
              visible={4}
              visibleNarrow={1}
              gap="24px"
              autoplay
              loop
              controls="bar"
            >
              {filteredProducts.map((product) => (
                product.isFallback ? (
                  <BabyPreviewProductCard
                    key={product.id}
                    product={product}
                    t={t}
                    language={language}
                    isAdded={previewBag.has(product.id)}
                    onAdd={addFallbackProduct}
                    onQuickView={openQuickView}
                  />
                ) : (
                  <ProductCard
                    key={product.sku}
                    product={product}
                    brand={STORE_KEY}
                    quickViewLabel={t('baby.quickView')}
                    onQuickView={() => openQuickView(product)}
                  />
                )
              ))}
            </Slider>
            </>
          )}

          <div className="baby-collection__footer">
            <button
              type="button"
              className="baby-btn baby-btn--link ds-hit"
              onClick={hasFilters ? clearFilters : scrollToCollection}
            >
              {hasFilters ? t('baby.collection.showAll') : t('baby.collection.backToTop')}
            </button>
          </div>
        </div>
      </section>

      <section
        id="brand-story"
        className="baby-section baby-story ds-reveal"
        aria-labelledby="baby-story-title"
      >
        <div className="baby-container baby-story__layout">
          <div className="baby-photo baby-story__media">
            <Photo src={STORY_IMAGE} alt={t('baby.story.mediaAlt', { defaultValue: '' })} />
          </div>
          <div className="baby-story__text">
            <span className="baby-eyebrow">{t('baby.story.eyebrow')}</span>
            <h2 id="baby-story-title" className="baby-section-title">
              {t('baby.story.title')}
            </h2>
            <p>{t('baby.story.philosophy')}</p>
            <button
              type="button"
              className="baby-btn baby-btn--link ds-hit"
              onClick={scrollToCollection}
            >
              {t('baby.story.cta', { defaultValue: 'Կարդալ մեր պատմությունը' })} →
            </button>
          </div>
        </div>
      </section>

      <section className="baby-section baby-care ds-reveal" aria-labelledby="baby-care-title">
        <div className="baby-container">
          <div className="baby-care__bar">
            <div>
              <span className="baby-eyebrow">{t('baby.care.eyebrow')}</span>
              <h2 id="baby-care-title" className="baby-section-title">
                {t('baby.care.title')}
              </h2>
              <p className="baby-section-subtitle">{t('baby.care.intro')}</p>
            </div>
            <button
              type="button"
              className="baby-btn baby-btn--primary ds-hit"
              aria-expanded={showCare}
              onClick={() => setShowCare((v) => !v)}
            >
              {showCare
                ? t('baby.care.hide', { defaultValue: 'Թաքցնել ուղեցույցը' })
                : t('baby.care.cta', { defaultValue: 'Կարդալ ուղեցույցը' })}
            </button>
          </div>
          {showCare && (
            <div className="baby-care-cards">
              {CARE_STEP_KEYS.map((key, idx) => (
                <article key={key} className="baby-care-card">
                  <span className="baby-care-card__num">0{idx + 1}</span>
                  <p className="baby-care-card__text">{t(key)}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Wholesale brand={STORE_KEY} />
      <BabyQuickView
        product={visibleQuickViewProduct}
        t={t}
        language={language}
        status={quickViewStatus}
        busy={quickViewBusy}
        onClose={closeQuickView}
        onAdd={addQuickViewProduct}
      />
    </main>
  )
}
