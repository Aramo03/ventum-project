import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/ProductCard/ProductCard.jsx';
import CatalogState from '../../components/CatalogState/CatalogState.jsx';
import Wholesale from '../../components/Wholesale/Wholesale.jsx';
import Slider from '../../components/Slider/Slider.jsx';
import {
  STORE_KEY,
  TEXTILE_FEATURED_LIMIT,
  TEXTILE_HERO_FRAMES,
  TEXTILE_HIGHLIGHTS,
  TEXTILE_STORY_FRAMES,
  TEXTILE_VISUAL_CATEGORIES,
  fetchTextileCategories,
  fetchTextileProducts,
  filterTextileProducts,
} from './textile';
import './textile.css';

function useIsNarrow() {
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = (e) => setIsNarrow(e.matches);
    setIsNarrow(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isNarrow;
}

export default function Textile() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isNarrow = useIsNarrow();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');

  const currentQuery = searchParams.get('q') || '';
  const currentCategory = searchParams.get('category') || '';

  const loadStorefront = useCallback(async () => {
    setStatus('loading');
    try {
      const [catList, prodList] = await Promise.all([
        fetchTextileCategories(),
        fetchTextileProducts(),
      ]);
      setCategories(catList.filter((cat) => !cat.store || cat.store === 'textile'));
      setProducts(prodList);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadStorefront();
  }, [loadStorefront, i18n.language]);

  const handleSelectCategory = (slug) => {
    const nextParams = new URLSearchParams(searchParams);
    if (!slug || nextParams.get('category') === slug) {
      nextParams.delete('category');
    } else {
      nextParams.set('category', slug);
    }
    setSearchParams(nextParams);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) {
      nextParams.set('q', value);
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams);
  };

  const handleResetFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    nextParams.delete('category');
    setSearchParams(nextParams);
  };

  const filteredProducts = useMemo(
    () =>
      filterTextileProducts(products, {
        q: currentQuery,
        category: currentCategory,
      }),
    [products, currentQuery, currentCategory]
  );

  const featuredProducts = useMemo(
    () => products.slice(0, TEXTILE_FEATURED_LIMIT),
    [products]
  );

  const categoryCards = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((cat) => ({
        slug: cat.slug || String(cat.id),
        name: cat.name || cat.slug,
        image: cat.image || null,
      }));
    }
    return TEXTILE_VISUAL_CATEGORIES.map((item) => ({
      slug: item.slug,
      name: t(`textile.categoryNames.${item.slug}`, { defaultValue: item.fallbackName }),
      image: null,
    }));
  }, [categories, t]);

  const filterSwapKey = `${currentCategory}|${currentQuery}|${status}`;

  const renderHeroFrame = (frame, index) => (
    <div key={frame.id} className="textile-editorial__inner">
      <div className="textile-editorial__content">
        <p className="textile-eyebrow">{t(frame.eyebrowKey)}</p>
        {index === 0 ? (
          <h1 id="textile-hero-title" className="textile-editorial__title">
            {t(frame.titleKey)}
          </h1>
        ) : (
          <h2 className="textile-editorial__title">{t(frame.titleKey)}</h2>
        )}
        <p className="textile-editorial__lead">{t(frame.descriptionKey)}</p>
        <div className="textile-editorial__actions">
          <a href="#textile-collection" className="textile-btn textile-btn--primary ds-hit">
            {t(frame.ctaKey)}
          </a>
        </div>
        <p className="textile-editorial__caption">{t(frame.captionKey)}</p>
      </div>
      <div className="textile-editorial__media">
        {frame.image ? (
          <img
            src={frame.image}
            alt={t(frame.titleKey)}
            className="textile-editorial__photo"
          />
        ) : (
          <div className="textile-editorial__photo-placeholder" aria-hidden="true" />
        )}
      </div>
    </div>
  );

  const renderStoryFrame = (frame, index) => (
    <div key={frame.id} className="textile-story__inner">
      <div className="textile-story__media">
        {frame.image ? (
          <img
            src={frame.image}
            alt={t(frame.titleKey)}
            className="textile-story__photo"
          />
        ) : (
          <div className="textile-story__photo-placeholder" aria-hidden="true" />
        )}
      </div>
      <div className="textile-story__content">
        <p className="textile-eyebrow">{t(frame.eyebrowKey)}</p>
        {index === 0 ? (
          <h2 id="textile-story-title" className="textile-story__title">
            {t(frame.titleKey)}
          </h2>
        ) : (
          <h3 className="textile-story__title">{t(frame.titleKey)}</h3>
        )}
        <p className="textile-story__text">{t(frame.bodyKey)}</p>
        <p className="textile-story__care">{t(frame.careKey)}</p>
      </div>
    </div>
  );

  return (
    <main className="textile-page" data-store="textile">
      {/* 1. Seasonal editorial */}
      <section className="textile-editorial ds-reveal" aria-labelledby="textile-hero-title">
        {TEXTILE_HERO_FRAMES.length > 1 ? (
          <Slider label={t('textile.editorial.title')} visible={1} visibleNarrow={1}>
            {TEXTILE_HERO_FRAMES.map((frame, index) => renderHeroFrame(frame, index))}
          </Slider>
        ) : (
          renderHeroFrame(TEXTILE_HERO_FRAMES[0], 0)
        )}
      </section>

      {/* 2. Shopping assurances */}
      <section className="textile-assurances ds-reveal" aria-label={t('textile.assurances.label')}>
        {isNarrow ? (
          <Slider label={t('textile.assurances.label')} visible={1} visibleNarrow={1}>
            {TEXTILE_HIGHLIGHTS.map((item) => (
              <div key={item.key} className="textile-assurance-item">
                <span className="textile-assurance-item__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="textile-assurance-item__text">
                  {t(`textile.assurances.${item.key}`)}
                </span>
              </div>
            ))}
          </Slider>
        ) : (
          <div className="textile-assurances__inner">
            {TEXTILE_HIGHLIGHTS.map((item) => (
              <div key={item.key} className="textile-assurance-item">
                <span className="textile-assurance-item__icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="textile-assurance-item__text">
                  {t(`textile.assurances.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Shop by category */}
      <section className="textile-categories ds-reveal" aria-labelledby="textile-categories-title">
        <div className="textile-section-head">
          <div>
            <h2 id="textile-categories-title" className="textile-section-title">
              {t('textile.categories.heading')}
            </h2>
          </div>
          <p className="textile-section-note">{t('textile.categories.subheading')}</p>
        </div>

        <div className="textile-category-grid">
          <Slider label={t('textile.categories.heading')} visible={5} visibleNarrow={1}>
            {categoryCards.map((cat) => {
              const isSelected = currentCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`textile-category-tile ds-hit ${isSelected ? 'is-active' : ''}`}
                  aria-pressed={isSelected}
                >
                  <div className="textile-category-tile__media">
                    {cat.image ? (
                      <img src={cat.image} alt={cat.name} />
                    ) : (
                      <div className="textile-media-blank" aria-hidden="true" />
                    )}
                  </div>
                  <span className="textile-category-tile__label">{cat.name}</span>
                </button>
              );
            })}
          </Slider>
        </div>
      </section>

      {/* 4. Brand story and care */}
      <section id="brand-story" className="textile-story ds-reveal" aria-labelledby="textile-story-title">
        {TEXTILE_STORY_FRAMES.length > 1 ? (
          <Slider label={t('textile.story.title')} visible={1} visibleNarrow={1}>
            {TEXTILE_STORY_FRAMES.map((frame, index) => renderStoryFrame(frame, index))}
          </Slider>
        ) : (
          renderStoryFrame(TEXTILE_STORY_FRAMES[0], 0)
        )}
      </section>

      {/* 5. Shoppable product collection */}
      <section
        id="textile-collection"
        className="textile-collection ds-reveal"
        aria-labelledby="textile-collection-title"
      >
        <div className="textile-collection__top">
          <div>
            <p className="textile-eyebrow">{t('textile.collection.eyebrow')}</p>
            <h2 id="textile-collection-title" className="textile-section-title">
              {t('textile.collection.heading')}
            </h2>
            <p className="textile-section-lead">{t('textile.collection.description')}</p>
          </div>
        </div>

        {status === 'ready' && featuredProducts.length > 0 && (
          <div className="textile-featured">
            <Slider
              label={t('textile.collection.heading')}
              visible={4}
              visibleNarrow={1}
            >
              {featuredProducts.map((product) => (
                <ProductCard
                  key={`featured-${product.sku || product.id}`}
                  product={product}
                  brand={STORE_KEY}
                />
              ))}
            </Slider>
          </div>
        )}

        <div className="textile-controls">
          <div className="textile-filter-pills" role="group" aria-label={t('textile.categories.heading')}>
            <button
              type="button"
              onClick={() => handleSelectCategory('')}
              className={`textile-pill ds-hit ${!currentCategory ? 'is-active' : ''}`}
            >
              {t('textile.filters.all')}
            </button>
            {categoryCards.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleSelectCategory(cat.slug)}
                className={`textile-pill ds-hit ${currentCategory === cat.slug ? 'is-active' : ''}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="textile-search-wrap">
            <label htmlFor="textile-search-input" className="sr-only">
              {t('textile.filters.searchPlaceholder')}
            </label>
            <input
              id="textile-search-input"
              type="search"
              className="textile-search-input"
              value={currentQuery}
              onChange={handleSearchChange}
              placeholder={t('textile.filters.searchPlaceholder')}
            />
          </div>
        </div>

        <div key={filterSwapKey} className="ds-swap">
          {status === 'loading' && (
            <CatalogState brand={STORE_KEY} state="loading" />
          )}

          {status === 'error' && (
            <CatalogState
              brand={STORE_KEY}
              state="error"
              onRetry={loadStorefront}
            />
          )}

          {status === 'ready' && filteredProducts.length === 0 && (
            <CatalogState
              brand={STORE_KEY}
              state="empty"
              onReset={handleResetFilters}
            />
          )}

          {status === 'ready' && filteredProducts.length > 0 && (
            <div className="textile-products-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.sku || product.id}
                  product={product}
                  brand={STORE_KEY}
                />
              ))}
            </div>
          )}
        </div>

        <div className="textile-collection__footer">
          <button
            type="button"
            onClick={handleResetFilters}
            className="textile-btn textile-btn--secondary ds-hit"
          >
            {t('textile.collection.secondaryAction')}
          </button>
        </div>
      </section>
      <Wholesale brand={STORE_KEY} />
    </main>
  );
}