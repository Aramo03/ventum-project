import { api } from '../../api/client'

export const PAGE_TITLE_KEY = 'pageTitles.baby'
export const STORE_KEY = 'baby'
export const BABY_STORE = STORE_KEY

export const ASSURANCE_KEYS = [
  { id: 'cotton', titleKey: 'baby.assurances.cottonTitle', textKey: 'baby.assurances.cottonText' },
  { id: 'delivery', titleKey: 'baby.assurances.deliveryTitle', textKey: 'baby.assurances.deliveryText' },
  { id: 'wash', titleKey: 'baby.assurances.washTitle', textKey: 'baby.assurances.washText' },
]

export const STORY_PILLAR_KEYS = [
  'baby.story.pillar1',
  'baby.story.pillar2',
  'baby.story.pillar3',
]

export const CARE_STEP_KEYS = [
  'baby.care.step1',
  'baby.care.step2',
  'baby.care.step3',
]

const FALLBACK_CATEGORY_DEFINITIONS = [
  { slug: 'clothing', key: 'clothing', image: '/baby/category-1.png' },
  { slug: 'bedding', key: 'bedding', image: '/baby/category-5.png' },
  { slug: 'nursery', key: 'nursery', image: '/baby/category-3.png' },
  { slug: 'essentials', key: 'essentials', image: '/baby/category-2.png' },
]

const FALLBACK_PRODUCT_DEFINITIONS = [
  {
    id: 'baby-preview-first-outfit',
    nameKey: 'baby.fallbackProducts.firstOutfit.name',
    descriptionKey: 'baby.fallbackProducts.firstOutfit.description',
    categorySlug: 'clothing',
    image: '/baby/category-4.png',
    price: 18900,
  },
  {
    id: 'baby-preview-crib-linen',
    nameKey: 'baby.fallbackProducts.cribLinen.name',
    descriptionKey: 'baby.fallbackProducts.cribLinen.description',
    categorySlug: 'bedding',
    image: '/baby/category-5.png',
    price: 34900,
  },
  {
    id: 'baby-preview-stroller',
    nameKey: 'baby.fallbackProducts.stroller.name',
    descriptionKey: 'baby.fallbackProducts.stroller.description',
    categorySlug: 'essentials',
    image: '/baby/category-2.png',
    price: 159000,
  },
  {
    id: 'baby-preview-high-chair',
    nameKey: 'baby.fallbackProducts.highChair.name',
    descriptionKey: 'baby.fallbackProducts.highChair.description',
    categorySlug: 'nursery',
    image: '/baby/category-3.png',
    price: 84900,
  },
]

export function createBabyFallbackCategories(t) {
  return FALLBACK_CATEGORY_DEFINITIONS.map((category) => ({
    ...category,
    name: t(`baby.categories.items.${category.key}`),
  }))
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