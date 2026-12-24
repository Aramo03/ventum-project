import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import { api } from '../../api/client.js'
import Price from '../../design/Price.jsx'
import Dialog from '../Dialog/Dialog.jsx'
import ProductImage from '../ProductCard/ProductImage.jsx'
import { collectionLink, useMenuCategories } from './header.js'

const SEARCH_DEBOUNCE_MS = 250

function useSuggestions(store, query) {
  const { i18n } = useTranslation()
  const [result, setResult] = useState({ products: [] })
  useEffect(() => {
    if (!query) {
      setResult({ products: [] })
      return
    }
    const controller = new AbortController()
    setResult({ products: [], notice: 'searchLoading' })
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/api/catalog/products/', {
          params: { store, q: query },
          signal: controller.signal,
        })
        if (controller.signal.aborted) return
        const rows = Array.isArray(data) ? data : data?.results || []
        setResult({ products: rows.filter((row) => row.sku && row.store === store).slice(0, 8) })
      } catch {
        if (!controller.signal.aborted) setResult({ products: [], notice: 'searchError' })
      }
    }, SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [store, query, i18n.language])
  return result
}

export default function SearchPanel({ shop, onDismiss }) {
  const { t } = useTranslation()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const input = useRef(null)
  const params = new URLSearchParams(search)
  const [store, setStore] = useState(shop || 'textile')
  const [query, setQuery] = useState(params.get('q') || '')
  const [active, setActive] = useState(-1)
  const text = query.trim().toLowerCase()
  const categories = useMenuCategories(store)
  const { products, notice } = useSuggestions(store, text)
  const choices = (categories || []).filter(({ name, slug }) =>
    `${name} ${slug}`.toLowerCase().includes(text),
  )
  const options = [...choices, ...products]
  const selected = active < options.length ? active : -1

  useEffect(() => {
    if (selected >= 0) document.getElementById(`suggest-${selected}`)?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  function go(option) {
    onDismiss()
    if (option?.sku) {
      navigate(`/product/${encodeURIComponent(option.sku)}`)
      return
    }
    if (option?.slug) {
      navigate(collectionLink(store, { category: option.slug }))
      return
    }
    const next = pathname === `/${store}` ? params : new URLSearchParams()
    if (text) next.set('q', query.trim())
    else next.delete('q')
    navigate(collectionLink(store, next))
  }

  function move(event) {
    if (!options.length || !['ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    const direction = event.key === 'ArrowDown' ? 1 : -1
    setActive(selected < 0
      ? direction === 1 ? 0 : options.length - 1
      : (selected + direction + options.length) % options.length)
  }

  return (
    <Dialog label={t('nav.search')} className="finder" onDismiss={onDismiss} initialFocus={input}>
      <div className="finder__stores" role="group" aria-label={t('stores.choose')}>
        {['textile', 'baby'].map((slug) => (
          <button key={slug} type="button" aria-pressed={slug === store} onClick={() => {
            setStore(slug)
            setActive(-1)
            input.current?.focus()
          }}>{t(`stores.${slug}`)}</button>
        ))}
      </div>
      <form className="finder__field" role="search" onSubmit={(event) => {
        event.preventDefault()
        go(options[selected])
      }}>
        <Search size={22} aria-hidden="true" />
        <input
          ref={input}
          type="search"
          value={query}
          role="combobox"
          aria-label={t('searchPlaceholder')}
          placeholder={t('searchPlaceholder')}
          aria-controls="suggestions"
          aria-expanded={!!options.length}
          aria-activedescendant={selected >= 0 ? `suggest-${selected}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          onChange={(event) => { setQuery(event.target.value); setActive(-1) }}
          onKeyDown={move}
        />
        <button className="ds-icon ds-hit" aria-label={t('nav.search')} type="submit">
          <ArrowRight size={24} aria-hidden="true" />
        </button>
      </form>
      <div id="suggestions" role="listbox" aria-label={t('nav.search')} className="finder__list">
        {options.map((option, index) => (
          <div
            role="option"
            id={`suggest-${index}`}
            key={option.sku || option.slug}
            aria-selected={index === selected}
            className="finder__option"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => go(option)}
          >
            {option.sku && (
              <span className="finder__image"><ProductImage src={option.image} /></span>
            )}
            <span>
              <small>{option.sku ? option.sku : t('searchCategories')}</small>
              {option.name || option.sku}
            </span>
            {option.sku ? <Price value={option.price} /> : <ArrowUpRight size={17} aria-hidden="true" />}
          </div>
        ))}
      </div>
      <p className="finder__notice" role="status">
        {notice ? t(notice) : text && !options.length ? t('searchEmpty') : ''}
      </p>
    </Dialog>
  )
}
