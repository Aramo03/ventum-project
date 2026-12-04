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

export const TEXTILE_VISUAL_CATEGORIES = [
  { slug: 'bed-linen', fallbackName: 'Bed Linen' },
  { slug: 'natural-fabrics', fallbackName: 'Natural Fabrics' },
  { slug: 'bath-towels', fallbackName: 'Bath Towels' },
  { slug: 'duvet-covers', fallbackName: 'Duvet Covers' },
  { slug: 'drapery-curtains', fallbackName: 'Drapery & Curtains' },
  { slug: 'table-linen', fallbackName: 'Table Linen' },
  { slug: 'fabrics-craft', fallbackName: 'Fabrics & Craft' },
  { slug: 'home-blankets', fallbackName: 'Home Blankets' },
  { slug: 'sleep-pillows', fallbackName: 'Sleep Pillows' },
  { slug: 'mattress-protectors', fallbackName: 'Mattress Protectors' },
];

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
  const normalizedCategory = category.trim().toLowerCase();

  return products.filter((product) => {
    if (!product || product.store !== 'textile') {
      return false;
    }

    if (normalizedCategory) {
      const productCategory = product.category;
      const categoryValues =
        typeof productCategory === 'string' || typeof productCategory === 'number'
          ? [String(productCategory)]
          : [
              productCategory?.slug,
              productCategory?.name,
              productCategory?.id,
            ].filter((value) => value !== undefined && value !== null);

      if (
        !categoryValues.some(
          (value) => String(value).toLowerCase() === normalizedCategory,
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