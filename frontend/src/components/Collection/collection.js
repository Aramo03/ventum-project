import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { fetchList } from '../../api/pages.js'
import { canonicalTextileCategory } from '../../pages/Textile/textile.js'
import { BABY_NAV_ITEMS, NAV_ITEMS, collectionLink } from '../Header/header.js'
import { prefersReducedMotion } from '../Slider/slider.js'

const empty = { categories: [], products: [] }

function categoryKey(store, value) {
  return store === 'textile' ? canonicalTextileCategory(value) : String(value || '').trim().toLowerCase()
}

function sections(store, categories, products) {
  const order = store === 'baby' ? BABY_NAV_ITEMS : NAV_ITEMS
  const positions = new Map(order.map(({ slug }, index) => [slug, index]))
  const bySlug = new Map()
  for (const category of categories) {
    if (category.store && category.store !== store) continue
    const slug = categoryKey(store, category.slug)
    if (slug) bySlug.set(slug, { slug, name: category.name || slug })
  }
  // Categories have no image field. Borrow only from their own published SKUs.
  for (const product of products) {
    const category = product.category
    const slug = categoryKey(store, category?.slug)
    if (!slug) continue
    if (!bySlug.has(slug)) bySlug.set(slug, { slug, name: category.name || slug })
    const section = bySlug.get(slug)
    if (!section.image && product.image) section.image = product.image
  }
  const rank = (category) => positions.get(category.slug) ?? order.length
  return [...bySlug.values()].sort((a, b) => rank(a) - rank(b))
}

export function useStorefront(store) {
  const { i18n } = useTranslation()
  const [attempt, setAttempt] = useState(0)
  const [catalog, setCatalog] = useState({ ...empty, status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    setCatalog({ ...empty, status: 'loading' })
    Promise.all([
      fetchList('/api/catalog/categories/', { store }, controller.signal),
      fetchList('/api/catalog/products/', { store }, controller.signal),
    ]).then(([categories, items]) => {
      if (controller.signal.aborted) return
      const products = items.filter((item) => item.store === store && item.sku && item.is_published !== false)
      setCatalog({ categories: sections(store, categories, products), products, status: 'ready' })
    }).catch(() => {
      if (!controller.signal.aborted) setCatalog({ ...empty, status: 'error' })
    })
    return () => controller.abort()
  }, [store, attempt, i18n.language])

  return { ...catalog, store, retry: () => setAttempt((value) => value + 1) }
}

export function filterProducts(products, store, category, query, order) {
  const text = query.trim().toLowerCase()
  const results = products.filter((product) => {
    const section = product.category
    if (category && categoryKey(store, section?.slug || section) !== category) return false
    if (!text) return true
    return [product.name, product.sku, product.description, section?.name]
      .some((value) => value?.toLowerCase().includes(text))
  })
  if (order === 'asc') results.sort((a, b) => Number(a.price) - Number(b.price))
  if (order === 'desc') results.sort((a, b) => Number(b.price) - Number(a.price))
  return results
}

export function useFilters({ store, products, categories, status }) {
  const { search, hash, key } = useLocation()
  const navigate = useNavigate()
  const [order, setOrder] = useState('')
  const params = useMemo(() => new URLSearchParams(search), [search])
  const query = params.get('q') || ''
  const raw = params.get('category') || ''
  const category = categoryKey(store, raw)
  const results = useMemo(() => filterProducts(products, store, category, query, order),
    [products, store, category, query, order])

  useEffect(() => {
    if (!raw || status !== 'ready') return
    const next = new URLSearchParams(params)
    if (raw !== category) next.set('category', category)
    else if (store === 'baby' && !categories.some((item) => category === item.slug)) next.delete('category')
    else return
    navigate({ search: next.toString(), hash }, { replace: true })
  }, [store, status, categories, category, raw, params, hash, navigate])

  useLayoutEffect(() => {
    if (status === 'loading') return
    const anchor = hash.slice(1) || (category || query ? `${store}-collection` : '')
    if (!anchor || document.activeElement?.closest('.collection__toolbar')) return
    const node = document.getElementById(anchor)
    if (!node) return
    node.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
    if (node.hasAttribute('tabindex')) node.focus({ preventScroll: true })
  }, [key, store, category, query, hash, status])

  function toCategory(slug) {
    const next = new URLSearchParams(params)
    if (slug && slug !== category) next.set('category', slug)
    else next.delete('category')
    return collectionLink(store, next)
  }

  function searchFor(value) {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    navigate(collectionLink(store, next), { replace: true })
  }

  function reset() {
    setOrder('')
    const next = new URLSearchParams(params)
    next.delete('category')
    next.delete('q')
    navigate(collectionLink(store, next))
  }

  return { order, setOrder, category, query, results, toCategory, searchFor, reset }
}
