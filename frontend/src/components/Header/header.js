import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { fetchList } from '../../api/pages.js'

export const LANGUAGES = [
  { code: 'am', label: 'ՀԱՅ', name: 'Հայերեն' },
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'ru', label: 'RU', name: 'Русский' },
]

export const NAV_ITEMS = [
  { key: 'nav.bedLinen', label: 'Bed Linen', slug: 'textile-home' },
  { key: 'nav.fabrics', label: 'Fabrics', slug: 'textile-fabrics' },
  { key: 'nav.towels', label: 'Towels', slug: 'textile-towels' },
  { key: 'nav.hotel', label: 'Hotel Series', slug: 'textile-hotel' },
  { key: 'nav.curtains', label: 'Curtains', slug: 'textile-curtains' },
  { key: 'nav.tablecloths', label: 'Tablecloths', slug: 'textile-tablecloths' },
  { key: 'nav.sewingSupplies', label: 'Sewing Supplies', slug: 'textile-sewing' },
  { key: 'nav.blankets', label: 'Blankets', slug: 'textile-blankets' },
  { key: 'nav.pillows', label: 'Pillows', slug: 'textile-pillows' },
  { key: 'nav.mattresses', label: 'Mattresses', slug: 'textile-mattresses' },
]

export const BABY_NAV_ITEMS = [
  { key: 'nav.babyApparel', label: 'Baby Apparel', slug: 'baby-care' },
  { key: 'nav.newbornSets', label: 'Newborn Sets', slug: 'baby-newborn' },
  { key: 'nav.nurseryCribs', label: 'Nursery Cribs', slug: 'baby-bedding' },
  { key: 'nav.strollers', label: 'Strollers', slug: 'baby-strollers' },
  { key: 'nav.highChairs', label: 'High Chairs', slug: 'baby-chairs' },
]

export function knownLanguage(code) {
  const base = String(code || '').split('-')[0]

  return LANGUAGES.some((language) => language.code === base)
    ? base
    : ''
}

export function useMenuCategories(store) {
  const { i18n, t } = useTranslation()
  const [categories, setCategories] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    setCategories(null)
    fetchList('/api/catalog/categories/', { store }, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setCategories(items.filter((item) => item.store === store))
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          const fallback = store === 'baby' ? BABY_NAV_ITEMS : NAV_ITEMS
          setCategories(fallback.map(({ key, slug }) => ({ name: t(key), slug })))
        }
      })
    return () => controller.abort()
  }, [store, i18n.language, t])
  return categories
}

export function collectionLink(store, params = {}) {
  return {
    pathname: `/${store}`,
    search: new URLSearchParams(params).toString(),
    hash: `#${store}-collection`,
  }
}

export const PHONE = '+374 10 55 44 33'
