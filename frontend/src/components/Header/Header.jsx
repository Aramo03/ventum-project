
import { useEffect, useRef, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'
import { useTranslation } from 'react-i18next'

import {
  LANGUAGES,
  NAV_ITEMS,
  BABY_NAV_ITEMS,
  knownLanguage,
  shopPathname,
} from './header.js'

import { api, AUTH_CHANGED_EVENT } from '../../api/client'
import { useShop } from '../../design/useShop.js'
import Slider from '../Slider/Slider.jsx'
import { CART_UPDATED_EVENT } from '../../pages/Cart/cart.js'

import './header.css'

const TOKEN_KEY = 'ventum_access_token'
const SEARCH_DEBOUNCE_MS = 250

function getDurationMs(value, fallback = 200) {
  const duration = String(value || '').trim()

  if (duration.endsWith('ms')) {
    return Number.parseFloat(duration) || fallback
  }

  if (duration.endsWith('s')) {
    return (Number.parseFloat(duration) || fallback / 1000) * 1000
  }

  return fallback
}

function getProductName(product, language) {
  const translations = product.translations

  if (typeof product.name === 'string') {
    return product.name
  }

  if (typeof product.name === 'object' && product.name !== null) {
    return (
      product.name[language] ||
      product.name.en ||
      product.name.am ||
      product.sku ||
      ''
    )
  }

  return (
    translations?.[language]?.name ||
    translations?.en?.name ||
    translations?.am?.name ||
    product.title ||
    product.sku ||
    ''
  )
}

function getProductImage(product) {
  const image =
    product.image_url ||
    product.main_image ||
    product.thumbnail ||
    product.image ||
    product.photo

  if (typeof image === 'string') return image

  if (image && typeof image === 'object') {
    return image.url || image.image || ''
  }

  return ''
}

function getProductPrice(product) {
  return (
    product.display_price ??
    product.final_price ??
    product.price ??
    null
  )
}

function getProductsFromResponse(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  if (Array.isArray(data?.products)) return data.products
  return []
}

function matchesSearchText(value, query) {
  const needle = String(query || '').trim().toLowerCase()
  if (!needle) return false
  return String(value || '').toLowerCase().includes(needle)
}

function buildCategorySuggestions(query, catalogCategories, navItems, labelFor) {
  const trimmed = String(query || '').trim()
  if (!trimmed) return []

  const suggestions = []
  const seen = new Set()

  for (const category of catalogCategories) {
    const slug = String(category?.slug || '').trim()
    const name = String(category?.name || '').trim()
    if (!slug || seen.has(slug)) continue
    if (!matchesSearchText(name, trimmed) && !matchesSearchText(slug, trimmed)) {
      continue
    }
    seen.add(slug)
    suggestions.push({ slug, label: name || slug })
  }

  for (const item of navItems) {
    const slug = String(item?.slug || '').trim()
    if (!slug || seen.has(slug)) continue
    const label = labelFor(item)
    if (
      !matchesSearchText(label, trimmed) &&
      !matchesSearchText(item.label, trimmed) &&
      !matchesSearchText(slug, trimmed)
    ) {
      continue
    }
    seen.add(slug)
    suggestions.push({ slug, label })
  }

  return suggestions.slice(0, 6)
}

export default function Header() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const shop = useShop()

  const isGateway = pathname === '/'
  const isProductPage = pathname.startsWith('/product/')
  const isCartPage = pathname === '/cart'
  const isBaby = shop === 'baby' || pathname.startsWith('/baby')

  const storePath =
    shop === 'baby'
      ? '/baby'
      : shop === 'textile'
        ? '/textile'
        : '/'

  const currentNavItems = isBaby ? BABY_NAV_ITEMS : NAV_ITEMS
  const shopPath = shopPathname(pathname)

  const urlQuery = searchParams.get('q') || ''
  const activeCategory = searchParams.get('category') || ''

  const [query, setQuery] = useState(urlQuery)
  const [cartCount, setCartCount] = useState(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const [searchResults, setSearchResults] = useState([])
  const [catalogCategories, setCatalogCategories] = useState([])
  const [isSearchLoading, setIsSearchLoading] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [activeSuggestion, setActiveSuggestion] = useState(-1)

  const [canScrollCategories, setCanScrollCategories] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const searchRef = useRef(null)
  const mobileToggleRef = useRef(null)
  const mobileNavRef = useRef(null)
  const categoryTrackRef = useRef(null)

  const languageTransitionInProgress = useRef(false)
  const pendingLanguage = useRef('')

  const activeLanguage = knownLanguage(
    i18n.resolvedLanguage || i18n.language,
  )

  const activeLanguageIndex = Math.max(
    0,
    LANGUAGES.findIndex(
      (language) => language.code === activeLanguage,
    ),
  )

  // CLOSE SEARCH WHEN CLICKING OUTSIDE
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false)
        setActiveSuggestion(-1)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  // SCROLL EFFECT
  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 20)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  // SEARCH QUERY SYNC
  useEffect(() => {
    setQuery(urlQuery)
    setActiveSuggestion(-1)
  }, [urlQuery])

  // LIVE PRODUCT SEARCH BY NAME OR SKU
  useEffect(() => {
    const trimmedQuery = query.trim()

    if (!trimmedQuery) {
      setSearchResults([])
      setIsSearchLoading(false)
      return
    }

    let cancelled = false

    const timer = window.setTimeout(async () => {
      setIsSearchLoading(true)

      try {
        const response = await api.get('/api/catalog/products/', {
          params: {
            q: trimmedQuery.toLowerCase(),
            store: isBaby ? 'baby' : 'textile',
          },
        })

        const products = getProductsFromResponse(response.data)

        if (!cancelled) {
          setSearchResults(products)
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Product search failed:', error)
          setSearchResults([])
        }
      } finally {
        if (!cancelled) {
          setIsSearchLoading(false)
        }
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query, isBaby, activeLanguage])

  // CATEGORY NAMES FOR THE ACTIVE STORE AND LANGUAGE
  useEffect(() => {
    let cancelled = false

    async function loadCategories() {
      try {
        const response = await api.get('/api/catalog/categories/', {
          params: {
            store: isBaby ? 'baby' : 'textile',
          },
        })

        if (!cancelled) {
          setCatalogCategories(getProductsFromResponse(response.data))
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Category search failed:', error)
          setCatalogCategories([])
        }
      }
    }

    loadCategories()

    return () => {
      cancelled = true
    }
  }, [isBaby, activeLanguage])

  // CART COUNT
  useEffect(() => {
    let cancelled = false

    async function loadCartCount() {
      if (!localStorage.getItem(TOKEN_KEY)) {
        if (!cancelled) setCartCount(null)
        return
      }

      try {
        const response = await api.get('/api/cart/')

        if (!cancelled) {
          setCartCount(response.data?.count ?? 0)
        }
      } catch {
        if (!cancelled) setCartCount(null)
      }
    }

    loadCartCount()

    window.addEventListener(CART_UPDATED_EVENT, loadCartCount)
    window.addEventListener(AUTH_CHANGED_EVENT, loadCartCount)

    return () => {
      cancelled = true
      window.removeEventListener(CART_UPDATED_EVENT, loadCartCount)
      window.removeEventListener(AUTH_CHANGED_EVENT, loadCartCount)
    }
  }, [pathname])

  // CATEGORY SLIDER MEASUREMENTS
  useEffect(() => {
    const track = categoryTrackRef.current
    if (!track) return

    function updateSlider() {
      const element = categoryTrackRef.current
      if (!element) return

      const hasOverflow =
        element.scrollWidth > element.clientWidth + 1

      setCanScrollCategories(hasOverflow)
      setCanScrollLeft(element.scrollLeft > 1)
      setCanScrollRight(
        element.scrollLeft + element.clientWidth <
          element.scrollWidth - 1,
      )
    }

    updateSlider()

    const observer = new ResizeObserver(updateSlider)
    observer.observe(track)

    track.addEventListener('scroll', updateSlider, {
      passive: true,
    })

    window.addEventListener('resize', updateSlider)

    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', updateSlider)
      window.removeEventListener('resize', updateSlider)
    }
  }, [currentNavItems, pathname, isMobileNavOpen, isProductPage, isCartPage])

  function scrollCategories(direction) {
    const track = categoryTrackRef.current
    if (!track) return

    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.75, 160),
      behavior: 'smooth',
    })
  }

  // MOBILE MENU ESCAPE + FOCUS
  useEffect(() => {
    if (!isMobileNavOpen) return

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setIsMobileNavOpen(false)
        mobileToggleRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isMobileNavOpen])

  useEffect(() => {
    if (isMobileNavOpen) return

    const nav = mobileNavRef.current

    if (nav && nav.contains(document.activeElement)) {
      mobileToggleRef.current?.focus()
    }
  }, [isMobileNavOpen])

  // SEARCH URL
  function writeShopQuery(value) {
    const next = new URLSearchParams(searchParams)
    const trimmed = value.trim()

    if (trimmed) {
      next.set('q', trimmed)
    } else {
      next.delete('q')
    }

    if (pathname === shopPath) {
      setSearchParams(next, { replace: true })
      return
    }

    navigate(
      {
        pathname: shopPath,
        search: next.toString(),
      },
      { replace: true },
    )
  }

  // NAVIGATION LABELS
  function navLabel(item) {
    const translated = t(item.key)

    return translated === item.key
      ? item.label
      : translated
  }

  function categoryTo(slug) {
    const next = new URLSearchParams(searchParams)
    next.set('category', slug)

    return {
      pathname: shopPath,
      search: next.toString(),
      hash:
        shopPath === '/textile'
          ? '#textile-collection'
          : shopPath === '/baby'
            ? '#baby-collection'
            : undefined,
    }
  }

  // SELECT LANGUAGE
  async function selectLanguage(code) {
    const next = knownLanguage(code)

    if (!next) return

    const current = knownLanguage(
      i18n.resolvedLanguage || i18n.language,
    )

    if (!languageTransitionInProgress.current && next === current) {
      return
    }

    pendingLanguage.current = next

    if (languageTransitionInProgress.current) return

    languageTransitionInProgress.current = true

    const root = document.documentElement

    const reducedMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false

    try {
      if (!reducedMotion) {
        root.classList.add('is-language-transitioning')

        const durationValue = window
          .getComputedStyle(root)
          .getPropertyValue('--ds-duration-base')

        const duration = getDurationMs(durationValue)

        await new Promise((resolve) =>
          window.setTimeout(resolve, duration),
        )
      }

      while (pendingLanguage.current) {
        const target = pendingLanguage.current
        pendingLanguage.current = ''

        try {
          localStorage.setItem('i18nextLng', target)
        } catch {
          // Language switch still works without localStorage.
        }

        const active = knownLanguage(
          i18n.resolvedLanguage || i18n.language,
        )

        if (target !== active) {
          try {
            await i18n.changeLanguage(target)
          } catch {
            // Keep current language if changing fails.
          }
        }
      }
    } finally {
      root.classList.remove('is-language-transitioning')
      languageTransitionInProgress.current = false
    }
  }

  const categorySuggestions = buildCategorySuggestions(
    query,
    catalogCategories,
    currentNavItems,
    navLabel,
  )
  const visibleProducts = searchResults.slice(0, 8)
  const suggestionCount =
    categorySuggestions.length + visibleProducts.length

  function closeSearch() {
    setIsSearchOpen(false)
    setActiveSuggestion(-1)
  }

  function openCategory(slug) {
    if (!slug) return

    closeSearch()
    navigate(categoryTo(slug))
  }

  function openProduct(product) {
    const identifier = product?.sku || product?.id

    if (!identifier) return

    closeSearch()
    navigate(`/product/${encodeURIComponent(identifier)}`)
  }

  function selectSuggestion(index) {
    if (index < 0) return

    if (index < categorySuggestions.length) {
      openCategory(categorySuggestions[index]?.slug)
      return
    }

    openProduct(visibleProducts[index - categorySuggestions.length])
  }

  function moveSuggestion(direction) {
    if (!suggestionCount) return

    setIsSearchOpen(true)
    setActiveSuggestion((current) => {
      if (current < 0) return direction > 0 ? 0 : suggestionCount - 1

      const next = current + direction
      if (next < 0) return suggestionCount - 1
      if (next >= suggestionCount) return 0
      return next
    })
  }

  function submitSearch() {
    if (
      isSearchOpen &&
      activeSuggestion >= 0 &&
      activeSuggestion < suggestionCount
    ) {
      selectSuggestion(activeSuggestion)
      return
    }

    writeShopQuery(query)
    closeSearch()
  }

  return (
    <header
      className={`site-header ${
        isBaby
          ? 'site-header--baby'
          : 'site-header--textile'
      } ${isGateway ? 'site-header--gateway' : ''} ${
        isProductPage ? 'site-header--product' : ''
      } ${isCartPage ? 'site-header--checkout' : ''} ${
        isScrolled ? 'is-scrolled' : ''
      }`}
    >
      {/* TOP BAR */}
      <div className="site-header__top">
        <div className="site-header__top-inner">
          <div className="site-header__switch">
            <Link
              to="/textile"
              className={`site-header__switch-item ds-hit ${
                !isGateway && !isBaby ? 'is-active' : ''
              }`}
            >
              <img
                src="/brand/ventum-textile.jpg"
                alt=""
                width="22"
                height="22"
                className="site-header__switch-mark site-header__switch-mark--textile"
              />
              <span>Ventum Textile</span>
            </Link>

            <Link
              to="/baby"
              className={`site-header__switch-item ds-hit ${
                isBaby ? 'is-active' : ''
              }`}
            >
              <img
                src="/brand/ventum-baby.jpg"
                alt=""
                width="22"
                height="22"
                className="site-header__switch-mark site-header__switch-mark--baby"
              />
              <span>Ventum Baby</span>
            </Link>
          </div>

          <p className="site-header__tagline">
            {isGateway
              ? t('gateway.identitiesLead')
              : isBaby
                ? t('header.babyTagline')
                : t('header.textileTagline')}
          </p>

          {isProductPage && (
            <p className="site-header__tagline">
              {t('smallComforts')}
            </p>
          )}

          {isCartPage && (
            <p className="site-header__tagline">
              <Link to={storePath}>
                {t('continueShopping')}
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* MAIN HEADER */}
      <div className="site-header__main">
        <div className="site-header__main-inner">
          {/* BRAND */}
          <Link
            to={isGateway ? '/' : isBaby ? '/baby' : '/textile'}
            className="site-header__brand"
          >
            <strong>VENTUM</strong>
            {!isGateway && (
              <span>{isBaby ? 'BABY' : 'textile'}</span>
            )}
          </Link>

          {/* SEARCH */}
          <form
            ref={searchRef}
            className="site-header__search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              submitSearch()
            }}
          >
            <span className="site-header__search-icon">
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4 4" />
              </svg>
            </span>

            <input
              type="search"
              value={query}
              role="combobox"
              aria-expanded={Boolean(isSearchOpen && query.trim())}
              aria-controls="site-header-search-results"
              aria-autocomplete="list"
              aria-activedescendant={
                activeSuggestion >= 0
                  ? `site-header-search-option-${activeSuggestion}`
                  : undefined
              }
              onFocus={() => setIsSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.preventDefault()
                  closeSearch()
                  return
                }

                if (event.key === 'Enter') {
                  event.preventDefault()
                  submitSearch()
                  return
                }

                if (!isSearchOpen || !query.trim() || !suggestionCount) {
                  return
                }

                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  moveSuggestion(1)
                } else if (event.key === 'ArrowUp') {
                  event.preventDefault()
                  moveSuggestion(-1)
                }
              }}
              onChange={(event) => {
                setQuery(event.target.value)
                setIsSearchOpen(true)
                setActiveSuggestion(-1)
              }}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              autoComplete="off"
            />

            {isSearchOpen && query.trim() && (
              <div
                id="site-header-search-results"
                className="site-header__search-results"
                role="listbox"
              >
                {categorySuggestions.length > 0 && (
                  <div className="site-header__search-label">
                    {t('searchCategories')}
                  </div>
                )}

                {categorySuggestions.map((category, index) => (
                  <button
                    key={category.slug}
                    id={`site-header-search-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={activeSuggestion === index}
                    className={`site-header__search-category${
                      activeSuggestion === index ? ' is-active' : ''
                    }`}
                    onMouseEnter={() => setActiveSuggestion(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => openCategory(category.slug)}
                  >
                    {category.label}
                  </button>
                ))}

                {visibleProducts.length > 0 && (
                  <div className="site-header__search-label">
                    {t('searchProducts')}
                  </div>
                )}

                {visibleProducts.map((product, index) => {
                  const optionIndex = categorySuggestions.length + index
                  const productName = getProductName(
                    product,
                    activeLanguage,
                  )
                  const productImage = getProductImage(product)
                  const productPrice = getProductPrice(product)

                  return (
                    <button
                      key={product.sku || product.id}
                      id={`site-header-search-option-${optionIndex}`}
                      type="button"
                      role="option"
                      aria-selected={activeSuggestion === optionIndex}
                      className={`site-header__search-product${
                        activeSuggestion === optionIndex ? ' is-active' : ''
                      }`}
                      onMouseEnter={() => setActiveSuggestion(optionIndex)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => openProduct(product)}
                    >
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={productName}
                          className="site-header__search-product-image"
                        />
                      ) : (
                        <span className="site-header__search-product-placeholder">
                          V
                        </span>
                      )}

                      <span className="site-header__search-product-info">
                        <strong>{productName}</strong>

                        {productPrice !== null && (
                          <span className="site-header__search-product-price">
                            {productPrice}
                          </span>
                        )}
                      </span>
                    </button>
                  )
                })}

                {isSearchLoading && visibleProducts.length === 0 && (
                  <p>{t('searchLoading')}</p>
                )}

                {!isSearchLoading && suggestionCount === 0 && (
                  <p>{t('searchEmpty')}</p>
                )}
              </div>
            )}
          </form>

          {/* HEADER TOOLS */}
          <div className="site-header__tools">
            <div
              className="site-header__languages"
              role="group"
              aria-label="Language"
              style={{
                '--language-index': activeLanguageIndex,
              }}
            >
              <span
                className="site-header__language-indicator"
                aria-hidden="true"
              />

              {LANGUAGES.map((language) => (
                <button
                  key={language.code}
                  type="button"
                  className="site-header__lang ds-hit"
                  aria-pressed={activeLanguage === language.code}
                  aria-label={`Switch language to ${language.label}`}
                  onClick={() => selectLanguage(language.code)}
                >
                  {language.label}
                </button>
              ))}
            </div>

            <div className="site-header__actions">
              <Link
                to="/account"
                className="site-header__account ds-hit"
                aria-label={t('pageTitles.account')}
                title={t('pageTitles.account')}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 21c0-4 2.8-6.5 7-6.5s7 2.5 7 6.5" />
                </svg>
              </Link>

              <Link
                to="/cart"
                className="site-header__cart ds-hit"
                aria-label={`${t('cart')} ${cartCount ?? ''}`}
                title={t('cart')}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="21"
                  height="21"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5.5 8h13l1 12h-15l1-12Z" />
                  <path d="M9 9V6a3 3 0 0 1 6 0v3" />
                </svg>

                {cartCount !== null && (
                  <span
                    key={cartCount}
                    className="site-header__cart-count ds-swap"
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY NAVIGATION */}
      <nav
        className="site-header__nav"
        aria-label="Main navigation"
      >
        <div className="site-header__nav-inner">
          {/* MOBILE TOGGLE */}
          <button
            ref={mobileToggleRef}
            type="button"
            className="site-header__mobile-toggle ds-hit"
            aria-expanded={isMobileNavOpen}
            aria-controls="site-header-category-list"
            onClick={() =>
              setIsMobileNavOpen((previous) => !previous)
            }
          >
            <span className="site-header__mobile-toggle-label">
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>

              {t('allCategories', 'All categories')}
            </span>

            <svg
              className={`site-header__mobile-chevron ${
                isMobileNavOpen ? 'is-open' : ''
              }`}
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {/* CATEGORY SLIDER / MOBILE MENU */}
          <div
            ref={mobileNavRef}
            id="site-header-category-list"
            className={`site-header__category-list ${
              isMobileNavOpen ? 'is-open' : ''
            }`}
          >
            <div className="site-header__category-slider">
              {canScrollCategories && (
                <button
                  type="button"
                  className="site-header__slider-arrow site-header__slider-arrow--left ds-hit"
                  aria-label="Scroll categories left"
                  disabled={!canScrollLeft}
                  onClick={() => scrollCategories(-1)}
                >
                  ‹
                </button>
              )}

              <div
                ref={categoryTrackRef}
                className="site-header__category-track"
              >
                {currentNavItems.map((item) => (
                  <Link
                    key={item.key}
                    to={categoryTo(item.slug)}
                    className={`site-header__nav-item ds-hit${
                      activeCategory === item.slug
                        ? ' is-active'
                        : ''
                    }`}
                  >
                    {navLabel(item)}
                  </Link>
                ))}

                {!isBaby && (
                  <Link
                    to={`${shopPath}#wholesale`}
                    className="site-header__wholesale ds-hit"
                  >
                    {t('wholesale')}
                  </Link>
                )}

                {isProductPage && (
                  <>
                    <Link
                      className="site-header__nav-item ds-hit"
                      to={storePath}
                    >
                      {t('allProducts')}
                    </Link>

                    <Link
                      className="site-header__nav-item ds-hit"
                      to={`${storePath}#brand-story`}
                    >
                      {t('ourStory')}
                    </Link>
                  </>
                )}

                {isCartPage && (
                  <Link
                    className="site-header__nav-item ds-hit"
                    to={storePath}
                  >
                    {t('continueShopping')}
                  </Link>
                )}
              </div>

              {canScrollCategories && (
                <button
                  type="button"
                  className="site-header__slider-arrow site-header__slider-arrow--right ds-hit"
                  aria-label="Scroll categories right"
                  disabled={!canScrollRight}
                  onClick={() => scrollCategories(1)}
                >
                  ›
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
    </header>
  )
}
