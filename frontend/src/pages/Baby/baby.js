import { api } from '../../api/client'

export const PAGE_TITLE_KEY = 'pageTitles.baby'
export const STORE_KEY = 'baby'
export const BABY_STORE = STORE_KEY

export const STORY_PILLAR_KEYS = [
  'baby.story.pillar1',
  'baby.story.pillar2',
  'baby.story.pillar3',
]

export const BABY_FEATURED_LIMIT = 4

export const BABY_SECTIONS = [
  { slug: 'baby-care', labelKey: 'nav.babyApparel', image: '/baby/category-1.png' },
  { slug: 'baby-newborn', labelKey: 'nav.newbornSets', image: '/baby/category-4.png' },
  { slug: 'baby-bedding', labelKey: 'nav.nurseryCribs', image: '/baby/category-5.png' },
  { slug: 'baby-strollers', labelKey: 'nav.strollers', image: '/baby/category-2.png' },
  { slug: 'baby-chairs', labelKey: 'nav.highChairs', image: '/baby/category-3.png' },
]

const FALLBACK_CATEGORY_DEFINITIONS = BABY_SECTIONS

const FALLBACK_PRODUCT_DEFINITIONS = [
  {
    id: 'baby-preview-first-outfit',
    nameKey: 'baby.fallbackProducts.firstOutfit.name',
    descriptionKey: 'baby.fallbackProducts.firstOutfit.description',
    categorySlug: 'baby-care',
    image: '/baby/category-1.png',
    price: 18900,
  },
  {
    id: 'baby-preview-newborn',
    nameKey: 'baby.fallbackProducts.firstOutfit.name',
    descriptionKey: 'baby.fallbackProducts.firstOutfit.description',
    categorySlug: 'baby-newborn',
    image: '/baby/category-4.png',
    price: 24900,
  },
  {
    id: 'baby-preview-crib-linen',
    nameKey: 'baby.fallbackProducts.cribLinen.name',
    descriptionKey: 'baby.fallbackProducts.cribLinen.description',
    categorySlug: 'baby-bedding',
    image: '/baby/category-5.png',
    price: 34900,
  },
  {
    id: 'baby-preview-stroller',
    nameKey: 'baby.fallbackProducts.stroller.name',
    descriptionKey: 'baby.fallbackProducts.stroller.description',
    categorySlug: 'baby-strollers',
    image: '/baby/category-2.png',
    price: 159000,
  },
  {
    id: 'baby-preview-high-chair',
    nameKey: 'baby.fallbackProducts.highChair.name',
    descriptionKey: 'baby.fallbackProducts.highChair.description',
    categorySlug: 'baby-chairs',
    image: '/baby/category-3.png',
    price: 84900,
  },
]

export function createBabyFallbackCategories(t) {
  return BABY_SECTIONS.map((category) => ({
    ...category,
    name: t(category.labelKey),
  }))
}

export function orderBabyCategories(categories) {
  const bySlug = new Map(
    categories.map((category) => [String(category?.slug || '').trim().toLowerCase(), category]),
  )
  const ordered = BABY_SECTIONS.flatMap((section) => {
    const category = bySlug.get(section.slug)
    if (!category) return []
    return [{
      ...category,
      slug: section.slug,
      image: category.image || section.image,
    }]
  })
  const known = new Set(BABY_SECTIONS.map((section) => section.slug))
  const extras = categories.filter(
    (category) => !known.has(String(category?.slug || '').trim().toLowerCase()),
  )
  return [...ordered, ...extras]
}

export function createBabyFallbackProducts(t) {
  const categories = new Map(
    createBabyFallbackCategories(t).map((category) => [category.slug, category]),
  )

  return FALLBACK_PRODUCT_DEFINITIONS.map((product) => ({
    ...product,
    name: t(product.nameKey),
    description: t(product.descriptionKey),
    category: categories.get(product.categorySlug),
    store: STORE_KEY,
    isFallback: true,
  }))
}

function extractList(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

async function fetchAllPages(url, params) {
  const items = []
  for (let page = 1; page <= 20; page += 1) {
    const { data } = await api.get(url, { params: { ...params, page } })
    if (Array.isArray(data)) return data
    items.push(...extractList(data))
    if (!data?.next) break
  }
  return items
}

export async function fetchBabyCatalog() {
  const [categoryList, productList] = await Promise.all([
    fetchAllPages('/api/catalog/categories/', { store: STORE_KEY }),
    fetchAllPages('/api/catalog/products/', { store: STORE_KEY }),
  ])

  const categories = categoryList.filter(
    (category) => !category.store || category.store === STORE_KEY,
  )
  const products = productList.filter(
    (product) => product.store === STORE_KEY && product.published !== false,
  )

  return { categories, products }
}

export function filterBabyProducts(products, { category, q }) {
  const normalizedCategory = (category || '').trim().toLowerCase()
  const normalizedQuery = (q || '').trim().toLowerCase()

  return products.filter((product) => {
    if (product.store !== STORE_KEY) return false

    if (normalizedCategory) {
      const productSlug = (product.category?.slug || '').toLowerCase()
      if (productSlug !== normalizedCategory) return false
    }

    if (normalizedQuery) {
      const name = (product.name || '').toLowerCase()
      const sku = (product.sku || '').toLowerCase()
      const catName = (product.category?.name || '').toLowerCase()
      return (
        name.includes(normalizedQuery) ||
        sku.includes(normalizedQuery) ||
        catName.includes(normalizedQuery)
      )
    }

    return true
  })
}