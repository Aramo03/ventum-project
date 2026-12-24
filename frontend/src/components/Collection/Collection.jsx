import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUp, ArrowUpRight, ChevronDown, Search, X } from 'lucide-react'
import Slider from '../Slider/Slider.jsx'
import ProductCard from '../ProductCard/ProductCard.jsx'
import ProductImage from '../ProductCard/ProductImage.jsx'
import CatalogState from '../CatalogState/CatalogState.jsx'
import { useFilters } from './collection.js'
import './collection.css'

function CategoryRail({ categories, store, filters }) {
  const { t } = useTranslation()
  const [tablet, setTablet] = useState(() => window.matchMedia('(min-width: 640px)').matches)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 640px)')
    const update = () => setTablet(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  if (categories.length === 0) return null

  return (
    <section className="swatches ds-section" aria-labelledby="swatches-title">
      <h2 className="ds-heading" id="swatches-title">{t('categories.heading')}</h2>
      <Slider label={t('edition.sections')} visible={Math.min(categories.length, 5)}
        visibleNarrow={Math.min(categories.length, tablet ? 3 : 2)} controls="bar" gap="var(--ds-gutter)">
        {categories.map(({ slug, image, name }, index) => (
          <Link key={slug} className="swatch" to={filters.toCategory(slug)}
            aria-current={filters.category === slug ? 'true' : undefined}>
            <div className="swatch__image">
              <ProductImage src={image} store={store} />
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <span className="swatch__name">{name}<ArrowUpRight size={18} aria-hidden="true" /></span>
          </Link>
        ))}
      </Slider>
    </section>
  )
}

function Toolbar({ categories, filters }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { category, query, order, setOrder, toCategory, searchFor, reset } = filters
  return (
    <div className="collection__toolbar">
      <label className="collection__control">
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label={t('nav.search')} placeholder={t('textile.filters.searchPlaceholder')}
          value={query} onChange={(event) => searchFor(event.target.value)} />
      </label>
      <label className="collection__control">
        <select aria-label={t('edition.pick')} value={category}
          onChange={(event) => navigate(toCategory(event.target.value))}>
          <option value="">{t('categories.all')}</option>
          {category && !categories.some((item) => item.slug === category) && <option value={category}>{category}</option>}
          {categories.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </label>
      <label className="collection__control">
        <select aria-label={t('textile.sortLabel')} value={order} onChange={(event) => setOrder(event.target.value)}>
          <option value="">{t('textile.sortLabel')}</option>
          <option value="asc">{t('textile.sortPriceAsc')}</option>
          <option value="desc">{t('textile.sortPriceDesc')}</option>
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </label>
      {(category || query || order) && (
        <button type="button" className="ds-link ds-hit" onClick={reset}>
          <X size={17} aria-hidden="true" /> {t('collection.resetFilters')}
        </button>
      )}
    </div>
  )
}

export default function Collection({ catalog }) {
  const { t } = useTranslation()
  const { store, status, categories, retry } = catalog
  const filters = useFilters(catalog)
  const { category, query, results, order, reset } = filters
  const id = `${store}-collection`
  return (
    <div className="ds-wrap">
      <CategoryRail categories={categories} store={store} filters={filters} />
      <section className="collection ds-section" id={id} tabIndex={-1} aria-labelledby={`${id}-title`}>
        <div className="collection__heading">
          <h2 className="ds-title" id={`${id}-title`}>{t('edition.collection')}</h2>
          <p role="status">{status === 'ready' && t('productCount', { count: results.length })}</p>
        </div>
        <Toolbar categories={categories} filters={filters} />
        {status !== 'ready' || results.length === 0 ? (
          <CatalogState state={status === 'ready' ? 'empty' : status} brand={store}
            onRetry={retry} onReset={category || query ? reset : undefined} />
        ) : (
          <div className="collection__grid ds-swap" key={`${category}:${query}:${order}`}>
            {results.map((product) => <ProductCard key={product.sku} product={product} />)}
          </div>
        )}
        {results.length > 4 && (
          <button type="button" className="collection__return ds-link ds-hit" onClick={() => {
            document.getElementById(id)?.focus()
            document.getElementById(id)?.scrollIntoView({ block: 'start' })
          }}>
            <ArrowUp size={18} aria-hidden="true" />{t('collection.backToTop')}
          </button>
        )}
      </section>
    </div>
  )
}
