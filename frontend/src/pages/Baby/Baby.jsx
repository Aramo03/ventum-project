import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import ProductCard from '../../components/ProductCard/ProductCard.jsx'
import Slider from '../../components/Slider/Slider.jsx'
import CatalogState from '../../components/CatalogState/CatalogState.jsx'
import Wholesale from '../../components/Wholesale/Wholesale.jsx'
import {
  addProductToCart,
  productImageSrc,
} from '../../components/ProductCard/productCard.js'
import {
  STORE_KEY,
  createBabyFallbackCategories,
  fetchBabyCatalog,
  filterBabyProducts,
  orderBabyCategories,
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

function BabyMark({ kind }) {
  if (kind === 'star') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M12 3.4 14 8.7l5.6.5-4.2 3.6 1.3 5.4L12 15.4 7.3 18.2 8.6 12.8 4.4 9.2l5.6-.5Z" />
      </svg>
    );
  }
  if (kind === 'moon') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M15.2 4.2a7.1 7.1 0 1 0 4.4 12.6A6.1 6.1 0 0 1 15.2 4.2Z" />
      </svg>
    );
  }
  if (kind === 'cloud') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M7.2 16.6h9.1a3.2 3.2 0 0 0 .4-6.4 4.3 4.3 0 0 0-8.2-1.2 2.8 2.8 0 0 0-1.3 7.6Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <circle cx="8" cy="7.1" r="2.05" />
      <circle cx="16" cy="7.1" r="2.05" />
      <circle cx="12" cy="13.2" r="4.7" />
      <circle cx="10.3" cy="12.5" r="0.55" />
      <circle cx="13.7" cy="12.5" r="0.55" />
      <path d="M11.1 14.5c.5.45 1.3.45 1.8 0" />
    </svg>
  );
}

const BABY_KINDS = ['star', 'moon', 'bear', 'cloud'];
const BABY_TURNS = ['-12deg', '14deg', '9deg', '-8deg', '16deg', '-6deg'];

function babyScatter(offset, options = {}) {
  const sides = options.sides !== false;
  const secondFloor = options.floor2 !== false;
  const band = ['8%', '23%', '38%', '53%', '68%', '83%', '95%'];
  const band2 = ['15%', '31%', '47%', '63%', '79%', '93%'];
  const floor = ['14%', '32%', '50%', '68%', '86%'];
  const floor2 = ['6%', '24%', '42%', '60%', '78%', '94%'];
  const marks = [
    ...band.map((x, index) => ({
      kind: BABY_KINDS[(index + offset) % BABY_KINDS.length],
      place: 'band',
      x,
      turn: BABY_TURNS[index % BABY_TURNS.length],
      scale: '1',
    })),
    ...band2.map((x, index) => ({
      kind: BABY_KINDS[(index + offset + 1) % BABY_KINDS.length],
      place: 'band2',
      x,
      turn: BABY_TURNS[(index + 2) % BABY_TURNS.length],
      scale: '1',
    })),
    ...floor.map((x, index) => ({
      kind: BABY_KINDS[(index + offset + 2) % BABY_KINDS.length],
      place: 'floor',
      x,
      turn: BABY_TURNS[(index + 1) % BABY_TURNS.length],
      scale: '1',
    })),
    ...(secondFloor ? floor2.map((x, index) => ({
      kind: BABY_KINDS[(index + offset + 3) % BABY_KINDS.length],
      place: 'floor2',
      x,
      turn: BABY_TURNS[(index + 4) % BABY_TURNS.length],
      scale: '1',
    })) : []),
  ];

  if (!sides) return marks;

  return [
    ...marks,
    { kind: BABY_KINDS[offset % 4], place: 'left', y: '34%', turn: '10deg', scale: '1' },
    { kind: BABY_KINDS[(offset + 1) % 4], place: 'left', y: '70%', turn: '-14deg', scale: '1' },
    { kind: BABY_KINDS[(offset + 2) % 4], place: 'left2', y: '20%', turn: '8deg', scale: '1' },
    { kind: BABY_KINDS[(offset + 3) % 4], place: 'left2', y: '86%', turn: '-6deg', scale: '1' },
    { kind: BABY_KINDS[(offset + 2) % 4], place: 'right', y: '32%', turn: '-9deg', scale: '1' },
    { kind: BABY_KINDS[(offset + 3) % 4], place: 'right', y: '72%', turn: '12deg', scale: '1' },
    { kind: BABY_KINDS[offset % 4], place: 'right2', y: '18%', turn: '15deg', scale: '1' },
    { kind: BABY_KINDS[(offset + 1) % 4], place: 'right2', y: '84%', turn: '-11deg', scale: '1' },
  ];
}

const BABY_MOTIF_SETS = {
  hero: babyScatter(0, { floor2: false }),
  categories: babyScatter(1, { sides: false }),
  collection: babyScatter(2),
  story: babyScatter(3),
};

function BabyMotifs({ variant }) {
  return (
    <div className="baby-motifs" aria-hidden="true">
      {BABY_MOTIF_SETS[variant].map((motif, index) => (
        <span
          key={`${variant}-${motif.kind}-${index}`}
          className={`baby-motif baby-motif--${motif.place} baby-motif--${motif.kind}`}
          style={{
            '--motif-x': motif.x,
            '--motif-y': motif.y,
            '--motif-turn': motif.turn,
            '--motif-scale': motif.scale,
          }}
        >
          <BabyMark kind={motif.kind} />
        </span>
      ))}
    </div>
  );
}

function formatAmd(price, language) {
  const locale = language === 'am' ? 'hy-AM' : `${language || 'en'}-AM`
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'AMD',
    maximumFractionDigits: 0,
  }).format(Number(price))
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
  const [products, setProducts] = useState([])
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [quickViewStatus, setQuickViewStatus] = useState('')
  const [quickViewBusy, setQuickViewBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [swapKey, setSwapKey] = useState(0)

  const activeCategory = searchParams.get('category') || ''
  const activeQuery = searchParams.get('q') || ''
  const language = i18n.resolvedLanguage || i18n.language
  const displayCategories = useMemo(() => {
    const source = categories.length
      ? orderBabyCategories(categories)
      : createBabyFallbackCategories(t)
    return source.map((category, index) => ({
      ...category,
      name: category.name || t('baby.categories.all'),
      image: category.image || CATEGORY_IMAGES[index % CATEGORY_IMAGES.length],
    }))
  }, [categories, t])
  const displayProducts = products

  const loadCatalog = useCallback(async () => {
    const requestId = ++requestRef.current
    const translate = i18n.getFixedT(language)
    setLoading(true)
    setError(false)

    try {
      const data = await fetchBabyCatalog()

      if (requestId !== requestRef.current) return

      const nextCategories = data.categories.length
        ? orderBabyCategories(liveCategories(data.categories, data.products, translate))
        : createBabyFallbackCategories(translate)
      setCategories(nextCategories)
      setProducts(data.products)
    } catch {
      if (requestId === requestRef.current) {
        setCategories(createBabyFallbackCategories(translate))
        setProducts([])
        setError(true)
      }
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false)
      }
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

  const hasFilters = Boolean(activeCategory || activeQuery)
  const activeCategoryName =
    displayCategories.find((category) => category.slug === activeCategory)?.name ||
    activeCategory
  const visibleQuickViewProduct =
    quickViewProduct?.isFallback
      ? displayProducts.find((product) => product.id === quickViewProduct.id) ||
        quickViewProduct
      : quickViewProduct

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
        <BabyMotifs variant="hero" />
        <div className="baby-container baby-hero__grid">
          <div className="baby-hero__text">
            <figure className="baby-brand-mark">
              <img
                src="/brand/ventum-baby.jpg"
                alt="Ventum Baby"
                width="770"
                height="1024"
              />
            </figure>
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
      </section>

      <section className="baby-section baby-categories ds-reveal">
        <BabyMotifs variant="categories" />
        <div className="baby-container">
          <div className="baby-section-head">
            <div>
              <h2 className="baby-section-title">{t('baby.categories.heading')}</h2>
              <p className="baby-section-subtitle">{t('baby.categories.subheading')}</p>
            </div>
          </div>
          <Slider
            className="baby-category-slider"
            label={t('baby.categories.heading')}
            visible={5}
            visibleNarrow={1}
            gap="20px"
            controls="bar"
            flow
          >
            {displayCategories.map((category, index) => (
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
      </section>

      <section id="baby-collection" className="baby-section baby-collection ds-reveal">
        <BabyMotifs variant="collection" />
        <div className="baby-container">
          <div className="baby-section-head">
            <div>
              <span className="baby-eyebrow">
                {t('baby.collection.eyebrow', { defaultValue: "Parents' most loved" })}
              </span>
              <h2 className="baby-section-title">{t('baby.collection.heading')}</h2>
              {!loading && !error && (
                <p className="baby-section-subtitle">
                  {t('baby.collection.count', { count: filteredProducts.length })}
                </p>
              )}
            </div>
            <div className="baby-filters">
              {activeCategory && (
                <span className="baby-chip ds-hit">
                  {t('baby.collection.categoryLabel')}: {activeCategoryName}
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
            </div>
          </div>

          {loading ? (
            <CatalogState state="loading" brand={STORE_KEY} />
          ) : error ? (
            <CatalogState state="error" brand={STORE_KEY} onRetry={loadCatalog} />
          ) : filteredProducts.length === 0 ? (
            <CatalogState state="empty" brand={STORE_KEY} onReset={clearFilters} />
          ) : (
            <div
              key={`${activeCategory}|${activeQuery}|${swapKey}`}
              className="baby-product-grid ds-swap"
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.sku}
                  product={product}
                  brand={STORE_KEY}
                  quickViewLabel={t('baby.quickView')}
                  onQuickView={() => openQuickView(product)}
                />
              ))}
            </div>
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
        <BabyMotifs variant="story" />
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
