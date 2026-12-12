import { api } from '../../api/client';

export const STORE_KEY = 'textile';

export const TEXTILE_FEATURED_LIMIT = 6;

export const TEXTILE_HERO_FRAMES = [
  {
    id: 'editorial-1',
    eyebrowKey: 'textile.editorial.eyebrow',
    titleKey: 'textile.editorial.title',
    descriptionKey: 'textile.editorial.description',
    ctaKey: 'textile.editorial.cta',
    captionKey: 'textile.editorial.caption',
    image: null,
  },
];

export const TEXTILE_STORY_FRAMES = [
  {
    id: 'story-1',
    eyebrowKey: 'textile.story.eyebrow',
    titleKey: 'textile.story.title',
    bodyKey: 'textile.story.body',
    careKey: 'textile.story.care',
    image: null,
  },
];

export const TEXTILE_HIGHLIGHTS = [
  { key: 'assurance1', icon: '✦' },
  { key: 'assurance2', icon: '◈' },
  { key: 'assurance3', icon: '◇' },
];

export const TEXTILE_SECTIONS = [
  { slug: 'textile-home', labelKey: 'nav.bedLinen', fallbackName: 'Bed linen' },
  { slug: 'textile-fabrics', labelKey: 'nav.fabrics', fallbackName: 'Fabrics' },
  { slug: 'textile-towels', labelKey: 'nav.towels', fallbackName: 'Towels' },
  { slug: 'textile-hotel', labelKey: 'nav.hotel', fallbackName: 'Hotel textiles' },
  { slug: 'textile-curtains', labelKey: 'nav.curtains', fallbackName: 'Curtains' },
  { slug: 'textile-tablecloths', labelKey: 'nav.tablecloths', fallbackName: 'Tablecloths' },
  { slug: 'textile-sewing', labelKey: 'nav.sewingSupplies', fallbackName: 'Sewing supplies' },
  { slug: 'textile-blankets', labelKey: 'nav.blankets', fallbackName: 'Blankets' },
  { slug: 'textile-pillows', labelKey: 'nav.pillows', fallbackName: 'Pillows' },
  { slug: 'textile-mattresses', labelKey: 'nav.mattresses', fallbackName: 'Mattresses' },
];

export const TEXTILE_VISUAL_CATEGORIES = TEXTILE_SECTIONS;

const TEXTILE_CATEGORY_ALIASES = {
  'bed-linen': 'textile-home',
  'natural-fabrics': 'textile-fabrics',
  'bath-towels': 'textile-towels',
  'duvet-covers': 'textile-blankets',
  'drapery-curtains': 'textile-curtains',
  'table-linen': 'textile-tablecloths',
  'fabrics-craft': 'textile-sewing',
  'home-blankets': 'textile-blankets',
  'sleep-pillows': 'textile-pillows',
  'mattress-protectors': 'textile-mattresses',
};

export function canonicalTextileCategory(value) {
  const slug = String(value || '').trim().toLowerCase();
  if (!slug) return '';
  return TEXTILE_CATEGORY_ALIASES[slug] || slug;
}

export async function fetchTextileCategories() {
  const response = await api.get('/api/catalog/categories/', {
    params: { store: 'textile' },
  });
  const data = response.data;
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

export async function fetchTextileProducts() {
  const response = await api.get('/api/catalog/products/', {
    params: { store: 'textile' },
  });
  const data = response.data;
  const items = Array.isArray(data)
    ? data
    : Array.isArray(data?.results)
      ? data.results
      : [];
  return items.filter((item) => item?.store === 'textile');
}

export function filterTextileProducts(products, { q = '', category = '' } = {}) {
  const normalizedQuery = q.trim().toLowerCase();
  const normalizedCategory = canonicalTextileCategory(category);

  return products.filter((product) => {
    if (!product || product.store !== 'textile') {
      return false;
    }

    if (normalizedCategory) {
      const productCategory = product.category;
      const categoryValues =
        typeof productCategory === 'string' || typeof productCategory === 'number'
          ? [canonicalTextileCategory(productCategory)]
          : [
              canonicalTextileCategory(productCategory?.slug),
              productCategory?.name,
              productCategory?.id,
            ].filter((value) => value !== undefined && value !== null && value !== '');

      if (
        !categoryValues.some(
          (value) => String(value).trim().toLowerCase() === normalizedCategory,
        )
      ) {
        return false;
      }
    }

    if (normalizedQuery) {
      const name = (product.name || '').toLowerCase();
      const sku = (product.sku || '').toLowerCase();
      const description = (product.description || '').toLowerCase();

      return (
        name.includes(normalizedQuery) ||
        sku.includes(normalizedQuery) ||
        description.includes(normalizedQuery)
      );
    }

    return true;
  });
}