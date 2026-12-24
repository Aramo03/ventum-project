import { useTranslation } from 'react-i18next'
import { emptyCopy, shopBrand } from './catalogState'
import '../../design/controls.css'
import './catalogState.css'

function SkeletonCard() {
  return (
    <div className="catalog-skeleton ds-skeleton" aria-hidden="true">
      <i className="catalog-skeleton__photo" />
      <i className="catalog-skeleton__name" />
      <i className="catalog-skeleton__price" />
    </div>
  )
}

export default function CatalogState({ state, brand, onRetry, onReset }) {
  const { t } = useTranslation()
  const shop = shopBrand(brand)

  if (state === 'loading') {
    return (
      <div className="catalog-state" data-brand={shop} aria-busy="true" role="status">
        <p className="ds-muted">{t('common.loading')}</p>
        <div className="collection__grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    )
  }

  if (state === 'error') {
    return (
      <section className="catalog-state catalog-state--panel" data-brand={shop} role="alert">
        <h2 className="ds-heading">{t('catalogState.errorTitle')}</h2>
        <p className="catalog-state__text">{t('catalogState.errorText')}</p>
        <button type="button" className="ds-btn ds-btn--card" onClick={onRetry}>
          {t('catalogState.retry')}
        </button>
      </section>
    )
  }

  const copy = emptyCopy(shop)

  return (
    <section className="catalog-state catalog-state--panel" data-brand={shop} role="status">
      <h2 className="ds-heading">{t(copy.titleKey)}</h2>
      <p className="catalog-state__text">{t(copy.textKey)}</p>
      {onReset ? (
        <button type="button" className="ds-btn ds-btn--card" onClick={onReset}>
          {t(copy.actionKey || 'collection.resetFilters')}
        </button>
      ) : null}
    </section>
  )
}
