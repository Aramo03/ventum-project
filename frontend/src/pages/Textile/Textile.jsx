import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  TEXTILE_SECTIONS,
  canonicalTextileCategory,
  fetchTextileCategories,
  fetchTextileProducts,
  filterTextileProducts,
} from './textile';
import './textile.css';
import heroImage from '../../assets/product-details/photo-3.png';
import storyImage from '../../assets/product-details/photo-2.png';
import categoryImageOne from '../../assets/product-details/photo-main.png';
import categoryImageTwo from '../../assets/product-details/photo-1.png';
import categoryImageThree from '../../assets/product-details/photo-2.png';
import categoryImageFour from '../../assets/product-details/photo-3.png';

function TextileMark({ kind }) {
  if (kind === 'scissors') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <circle cx="6.2" cy="6" r="2.15" />
        <circle cx="6.2" cy="18" r="2.15" />
        <path d="M8.1 7.3 19.5 17.6M8.1 16.7 19.5 6.4" />
      </svg>
    );
  }
  if (kind === 'thread') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <rect x="7" y="4.5" width="8.5" height="15" rx="2.2" />
        <path d="M7 8.2h8.5M7 15.8h8.5M15.5 12.2c2.3.3 3.4 1.5 2.5 3.1" />
      </svg>
    );
  }
  if (kind === 'tape') {
    return (
      <svg viewBox="0 0 24 24" focusable="false">
        <path d="M3.8 15.4c2.2-5.4 5.6-7.2 9.2-5.2 3.2 1.8 5.4 1.6 7.2-1.4" />
        <path d="M6.2 14.6v1.8M9.2 12.6v1.8M12.2 11.4v1.8M15.1 11.8v1.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <path d="M16.8 4.2 6.4 17.6" />
      <circle cx="17.2" cy="4.4" r="1.15" />
      <path d="M6.2 17.8c-1.3 1.8-.8 3.2.8 3" />
    </svg>
  );
}

const TEXTILE_KINDS = ['scissors', 'thread', 'tape', 'needle'];
const TEXTILE_TURNS = ['-14deg', '11deg', '8deg', '-16deg', '13deg', '-7deg'];

function textileScatter(offset, sides = true) {
  const band = ['7%', '22%', '37%', '52%', '67%', '82%', '94%'];
  const band2 = ['14%', '30%', '46%', '62%', '78%', '92%'];
  const floor = ['12%', '30%', '48%', '66%', '84%'];
  const floor2 = ['6%', '22%', '40%', '58%', '76%', '94%'];
  const marks = [
    ...band.map((x, index) => ({
      kind: TEXTILE_KINDS[(index + offset) % TEXTILE_KINDS.length],
      place: 'band',
      x,
      turn: TEXTILE_TURNS[index % TEXTILE_TURNS.length],
      scale: '1',
    })),
    ...band2.map((x, index) => ({
      kind: TEXTILE_KINDS[(index + offset + 2) % TEXTILE_KINDS.length],
      place: 'band2',
      x,
      turn: TEXTILE_TURNS[(index + 3) % TEXTILE_TURNS.length],
      scale: '1',
    })),
    ...floor.map((x, index) => ({
      kind: TEXTILE_KINDS[(index + offset + 1) % TEXTILE_KINDS.length],
      place: 'floor',
      x,
      turn: TEXTILE_TURNS[(index + 2) % TEXTILE_TURNS.length],
      scale: '1',
    })),
    ...floor2.map((x, index) => ({
      kind: TEXTILE_KINDS[(index + offset + 3) % TEXTILE_KINDS.length],
      place: 'floor2',
      x,
      turn: TEXTILE_TURNS[(index + 1) % TEXTILE_TURNS.length],
      scale: '1',
    })),
  ];

  if (!sides) return marks;

  return [
    ...marks,
    { kind: TEXTILE_KINDS[offset % 4], place: 'left', y: '36%', turn: '12deg', scale: '1' },
    { kind: TEXTILE_KINDS[(offset + 2) % 4], place: 'left', y: '68%', turn: '-10deg', scale: '1' },
    { kind: TEXTILE_KINDS[(offset + 1) % 4], place: 'left2', y: '22%', turn: '-8deg', scale: '1' },
    { kind: TEXTILE_KINDS[(offset + 3) % 4], place: 'left2', y: '84%', turn: '14deg', scale: '1' },
    { kind: TEXTILE_KINDS[(offset + 1) % 4], place: 'right', y: '30%', turn: '-12deg', scale: '1' },
    { kind: TEXTILE_KINDS[(offset + 3) % 4], place: 'right', y: '74%', turn: '9deg', scale: '1' },
    { kind: TEXTILE_KINDS[offset % 4], place: 'right2', y: '18%', turn: '11deg', scale: '1' },
    { kind: TEXTILE_KINDS[(offset + 2) % 4], place: 'right2', y: '86%', turn: '-15deg', scale: '1' },
  ];
}

const TEXTILE_MOTIF_SETS = {
  hero: textileScatter(0),
  categories: textileScatter(1, false),
  story: textileScatter(2),
  collection: textileScatter(3),
  assurances: [
    { kind: 'needle', place: 'left', y: '50%', turn: '12deg', scale: '1' },
    { kind: 'thread', place: 'right', y: '50%', turn: '-10deg', scale: '1' },
  ],
};

function TextileMotifs({ variant }) {
  return (
    <div className="textile-motifs" aria-hidden="true">
      {TEXTILE_MOTIF_SETS[variant].map((motif, index) => (
        <span
          key={`${variant}-${index}`}
          className={`textile-motif textile-motif--${motif.place}`}
          style={{
            '--motif-x': motif.x,
            '--motif-y': motif.y,
            '--motif-turn': motif.turn,
            '--motif-scale': motif.scale,
          }}
        >
          <TextileMark kind={motif.kind} />
        </span>
      ))}
    </div>
  );
}

const TEXTILE_SECTION_IMAGES = {
  'textile-home': categoryImageOne,
  'textile-fabrics': categoryImageTwo,
  'textile-towels': categoryImageThree,
  'textile-hotel': categoryImageFour,
  'textile-curtains': categoryImageTwo,
  'textile-tablecloths': categoryImageOne,
  'textile-sewing': categoryImageThree,
  'textile-blankets': categoryImageFour,
  'textile-pillows': categoryImageOne,
  'textile-mattresses': categoryImageTwo,
};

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

  const collectionRef = useRef(null);
  const requestRef = useRef(0);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');

  const currentQuery = searchParams.get('q') || '';
  const rawCategory = searchParams.get('category') || '';
  const currentCategory = canonicalTextileCategory(rawCategory);

  const loadStorefront = useCallback(async () => {
    const requestId = ++requestRef.current;
    setStatus('loading');
    setCategories([]);
    setProducts([]);

    try {
      const [catList, prodList] = await Promise.all([
        fetchTextileCategories(),
        fetchTextileProducts(),
      ]);

      if (requestId !== requestRef.current) return;

      setCategories(
        catList.filter((cat) => cat && (!cat.store || cat.store === 'textile')),
      );
      setProducts(prodList);
      setStatus('ready');
    } catch {
      if (requestId === requestRef.current) {
        setCategories([]);
        setProducts([]);
        setStatus('error');
      }
    }
  }, []);

  useEffect(() => {
    loadStorefront();
    return () => {
      requestRef.current += 1;
    };
  }, [loadStorefront, i18n.language]);

  const handleSelectCategory = (slug) => {
    const nextParams = new URLSearchParams(searchParams);
    const nextSlug = canonicalTextileCategory(slug);
    if (!nextSlug || canonicalTextileCategory(nextParams.get('category')) === nextSlug) {
      nextParams.delete('category');
    } else {
      nextParams.set('category', nextSlug);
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
    setSearchParams(nextParams, { replace: true });
  };

  const handleResetFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('q');
    nextParams.delete('category');
    setSearchParams(nextParams);
  };

  const handleExploreCollection = (event) => {
    event.preventDefault();
    const collection = collectionRef.current;
    if (!collection) return;

    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    collection.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    collection.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!rawCategory || rawCategory === currentCategory) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('category', currentCategory);
    setSearchParams(nextParams, { replace: true });
  }, [rawCategory, currentCategory, searchParams, setSearchParams]);

  useEffect(() => {
    if (!currentCategory || status === 'loading') return;
    const collection = collectionRef.current;
    if (!collection) return;
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    collection.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [currentCategory, status]);

  const filteredProducts = useMemo(
    () =>
      filterTextileProducts(products, {
        q: currentQuery,
        category: currentCategory,
      }),
    [products, currentQuery, currentCategory]
  );

  const featuredProducts = useMemo(() => {
    if (currentCategory || currentQuery) return [];
    return products.slice(0, TEXTILE_FEATURED_LIMIT);
  }, [products, currentCategory, currentQuery]);

  const categoryCards = useMemo(() => {
    const sectionBySlug = new Map(
      TEXTILE_SECTIONS.map((section) => [section.slug, section]),
    );

    const labeled = (cat) => {
      const slug = canonicalTextileCategory(cat.slug) || String(cat.id || '');
      const section = sectionBySlug.get(slug);
      return {
        slug,
        name:
          cat.name ||
          t(section?.labelKey || `textile.categoryNames.${slug}`, {
            defaultValue: section?.fallbackName || slug,
          }),
        image: cat.image || TEXTILE_SECTION_IMAGES[slug] || categoryImageOne,
      };
    };

    if (categories.length > 0) {
      const bySlug = new Map(
        categories.map((cat) => [canonicalTextileCategory(cat.slug), cat]),
      );
      const ordered = TEXTILE_SECTIONS.flatMap((section) => {
        const cat = bySlug.get(section.slug);
        return cat ? [labeled(cat)] : [];
      });
      const extras = categories
        .filter((cat) => !sectionBySlug.has(canonicalTextileCategory(cat.slug)))
        .map((cat) => labeled(cat));
      return [...ordered, ...extras];
    }

    return TEXTILE_SECTIONS.map((section) =>
      labeled({
        slug: section.slug,
        image: TEXTILE_SECTION_IMAGES[section.slug],
      }),
    );
  }, [categories, t]);

  const filterSwapKey = `${currentCategory}|${currentQuery}|${status}`;

  const heroFrames = TEXTILE_HERO_FRAMES.map((frame, index) =>
    index === 0 && !frame.image ? { ...frame, image: heroImage } : frame,
  );
  const storyFrames = TEXTILE_STORY_FRAMES.map((frame, index) =>
    index === 0 && !frame.image ? { ...frame, image: storyImage } : frame,
  );

  const renderHeroFrame = (frame, index) => (
    <div key={frame.id} className="textile-editorial__inner">
      <div className="textile-editorial__content">
        {index === 0 && (
          <figure className="textile-brand-mark">
            <img
              src="/brand/ventum-textile.jpg"
              alt="Ventum Textile"
              width="719"
              height="719"
            />
          </figure>
        )}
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
          <a
            href="#textile-collection"
            className="textile-btn textile-btn--primary ds-hit"
            onClick={handleExploreCollection}
          >
            {t(frame.ctaKey)}
          </a>
        </div>
        <p className="textile-editorial__caption">{t(frame.captionKey)}</p>
      </div>
      <div className="textile-editorial__media">
        {frame.image ? (
          <img
            src={frame.image}
            alt=""
            className="textile-editorial__photo"
            fetchPriority={index === 0 ? 'high' : 'auto'}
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
            alt=""
            className="textile-story__photo"
            loading="lazy"
            decoding="async"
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
        <TextileMotifs variant="hero" />
        {heroFrames.length > 1 ? (
          <Slider label={t('textile.editorial.title')} visible={1} visibleNarrow={1}>
            {heroFrames.map((frame, index) => renderHeroFrame(frame, index))}
          </Slider>
        ) : (
          heroFrames[0] && renderHeroFrame(heroFrames[0], 0)
        )}
      </section>

      {/* 2. Shopping assurances */}
      <section className="textile-assurances ds-reveal" aria-label={t('textile.assurances.label')}>
        <TextileMotifs variant="assurances" />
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
        <TextileMotifs variant="categories" />
        <div className="textile-section-head">
          <div>
            <h2 id="textile-categories-title" className="textile-section-title">
              {t('textile.categories.heading')}
            </h2>
          </div>
          <p className="textile-section-note">{t('textile.categories.subheading')}</p>
        </div>

        <Slider
          className="textile-category-slider"
          label={t('textile.categories.heading')}
          visible={5}
          visibleNarrow={1}
          gap="20px"
          controls="bar"
          flow
        >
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
                    <img src={cat.image} alt="" loading="lazy" decoding="async" />
                  ) : (
                    <div className="textile-media-placeholder" aria-hidden="true" />
                  )}
                </div>
                <span className="textile-category-tile__label">{cat.name}</span>
              </button>
            );
          })}
        </Slider>
      </section>

      {/* 4. Brand story and care */}
      <section id="brand-story" className="textile-story ds-reveal" aria-labelledby="textile-story-title">
        <TextileMotifs variant="story" />
        {storyFrames.length > 1 ? (
          <Slider label={t('textile.story.title')} visible={1} visibleNarrow={1}>
            {storyFrames.map((frame, index) => renderStoryFrame(frame, index))}
          </Slider>
        ) : (
          storyFrames[0] && renderStoryFrame(storyFrames[0], 0)
        )}
      </section>

      {/* 5. Shoppable product collection */}
      <section
        id="textile-collection"
        className="textile-collection ds-reveal"
        aria-labelledby="textile-collection-title"
        ref={collectionRef}
        tabIndex="-1"
      >
        <TextileMotifs variant="collection" />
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
              className="textile-featured-slider"
              label={t('textile.collection.heading')}
              visible={4}
              visibleNarrow={1}
              gap="20px"
              controls="bar"
              flow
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
              aria-pressed={!currentCategory}
            >
              {t('textile.filters.all')}
            </button>
            {categoryCards.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleSelectCategory(cat.slug)}
                className={`textile-pill ds-hit ${currentCategory === cat.slug ? 'is-active' : ''}`}
                aria-pressed={currentCategory === cat.slug}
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
          <button
            type="button"
            className="textile-filter-reset"
            onClick={handleResetFilters}
            disabled={!currentCategory && !currentQuery}
          >
            {t('textile.collection.secondaryAction')}
          </button>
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