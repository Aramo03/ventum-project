import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Check, ChevronDown, ChevronRight, Copy, Ruler, Truck } from 'lucide-react'
import { useProduct } from '../../api/useProduct.js'
import { rememberProductShop } from '../../design/useShop.js'
import Dialog from '../../components/Dialog/Dialog.jsx'
import { collectionLink } from '../../components/Header/header.js'
import { productSizes } from '../../components/ProductCard/productCard.js'
import ProductImage from '../../components/ProductCard/ProductImage.jsx'
import Purchase from '../../components/ProductCard/Purchase.jsx'
import Price from '../../design/Price.jsx'
import ThreadMark from '../../design/ThreadMark.jsx'
import Gallery from './Gallery.jsx'
import ProductTools, { CopyButton } from './ProductTools.jsx'
import { storePath } from './productDetails.js'
import './productDetails.css'

function Measurements({ product }) {
  const { t } = useTranslation()
  const sizes = productSizes(product)
  const [selected, setSelected] = useState(() => (sizes.find((size) => size.selected) || sizes[0])?.id)
  const [guide, setGuide] = useState(false)
  const copy = product.copy || {}
  const hasGuide = product.show_size_guide && (copy.size_guide_text || sizes.length > 0)
  if (!sizes.length && !hasGuide && !copy.color_name) return null

  return (
    <div className="measurements">
      <div className="measurements__heading">
        {sizes.length > 0 && <span>{copy.size_heading ?? t('productDetails.size')}</span>}
        {hasGuide && (
          <button className="ds-link ds-hit" type="button" onClick={() => setGuide(true)} aria-haspopup="dialog">
            <Ruler size={17} aria-hidden="true" />{copy.size_guide_label || t('productDetails.sizeGuide')}
          </button>
        )}
      </div>
      {sizes.length > 0 && (
        <>
          <div className="ds-actions" role="group" aria-label={t('productDetails.size')}>
            {sizes.map(({ id, label }) => (
              <button key={id} type="button" className="ds-size ds-hit" aria-pressed={selected === id}
                onClick={() => setSelected(id)}>{label}</button>
            ))}
          </div>
          <p className="measurements__note ds-muted">{t('edition.sizeNote')}</p>
        </>
      )}
      {copy.color_name && <p>{copy.color_heading ?? t('productDetails.color')}: {copy.color_name}</p>}
      {guide && (
        <Dialog label={t('productDetails.sizeGuide')} onDismiss={() => setGuide(false)}>
          <h2 className="ds-heading">{copy.size_guide_title || t('productDetails.sizeGuideTitle')}</h2>
          <p className="measurements__guide">{copy.size_guide_text || sizes.map(({ label }) => label).join(' · ')}</p>
        </Dialog>
      )}
    </div>
  )
}

function Added({ product, dismiss }) {
  const { t } = useTranslation()
  return (
    <Dialog className="added" label={t('productDetails.addedToast')} onDismiss={dismiss}>
      <h2 className="ds-heading"><Check size={23} aria-hidden="true" />{t('productDetails.addedToast')}</h2>
      <div className="added__line">
        <div><ProductImage src={product.image} eager /></div>
        <div>
          <strong>{product.name || product.sku}</strong>
          <p className="ds-muted">{product.sku}</p>
          <Price value={product.price} />
        </div>
      </div>
      <div className="ds-actions">
        <Link className="ds-btn" to="/cart">{t('productDetails.openCart')} <ArrowRight size={19} /></Link>
        <button type="button" onClick={dismiss} className="ds-link ds-hit">{t('continueShopping')}</button>
      </div>
    </Dialog>
  )
}

function MoreInformation({ product }) {
  const { t } = useTranslation()
  const copy = product.copy || {}
  const email = copy.help_email ?? t('productDetails.helpEmail')
  return (
    <div className="item-notes">
      {product.panels?.map((panel) => (
        <details key={panel.id}>
          <summary>{panel.title || panel.highlight || t('productDetails.about')} <ChevronDown size={17} /></summary>
          {panel.title && panel.highlight && <strong>{panel.highlight}</strong>}
          {panel.body && <p>{panel.body}</p>}
        </details>
      ))}
      <details>
        <summary>
          <span><Truck size={18} aria-hidden="true" />{t('cartPage.fulfillmentTitle')}</span>
          <ChevronDown size={17} aria-hidden="true" />
        </summary>
        <p>{copy.delivery_city ?? t('cartPage.fulfillmentYerevan')}</p>
        {copy.delivery_time && <p>{copy.delivery_time}</p>}
        <p>{t('edition.shippingNote')}</p>
      </details>
      {product.show_maker && (
        <div className="item-notes__maker">
          <ThreadMark />
          <div>
            <strong>{copy.maker_title ?? t(`stores.${product.store}`)}</strong>
            {copy.maker_text && <p>{copy.maker_text}</p>}
          </div>
        </div>
      )}
      {product.show_help && email && (
        <p className="item-notes__help">
          {copy.help_title ?? t('productDetails.helpTitle')}{' '}
          <a className="ds-link ds-hit" href={`mailto:${email}`}>{email}</a>
        </p>
      )}
    </div>
  )
}

export default function ProductDetails() {
  const { t } = useTranslation()
  const { sku } = useParams()
  const { product, status, retry } = useProduct(sku)
  const [added, setAdded] = useState(false)
  const store = product?.store
  useEffect(() => { if (store) rememberProductShop(store) }, [store])

  if (status === 'loading') {
    return (
      <main className="item ds-wrap ds-section" role="status">
        <div className="item__loading ds-skeleton" />
        <p>{t('productDetails.loading')}</p>
      </main>
    )
  }
  if (!product) {
    const missing = status === 'missing'
    return (
      <main className="ds-wrap ds-message" role="alert">
        <p className="ds-kicker">{t('productDetails.sku')} · {sku}</p>
        <h1 className="ds-title">{t(missing ? 'productDetails.notFound' : 'productDetails.loadErrorTitle')}</h1>
        <p>{t(missing ? 'productDetails.notFoundText' : 'productDetails.loadError')}</p>
        <div className="ds-actions">
          {!missing && <button className="ds-btn" type="button" onClick={retry}>{t('productDetails.retry')}</button>}
          <Link className="ds-link ds-hit" to="/">{t('pages.goHome')}</Link>
        </div>
      </main>
    )
  }

  const { category, name, description, copy = {} } = product
  return (
    <main className="item ds-wrap" data-brand={store}>
      <nav className="item__path" aria-label={t('productDetails.breadcrumbs')}>
        <Link to="/">{t('nav.home')}</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link to={storePath(store)}>{t(`stores.${store}`)}</Link>
        {category?.slug && (
          <>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to={collectionLink(store, { category: category.slug })}>{category.name}</Link>
          </>
        )}
      </nav>
      <div className="item__spread">
        <Gallery product={product} />
        <section className="item__purchase" aria-labelledby="item-title">
          <p className="ds-kicker">{copy.eyebrow ?? category?.name}</p>
          <h1 className="ds-title" id="item-title">{name || sku}</h1>
          <div className="item__meta">
            <Price value={product.price} />
            <CopyButton value={sku} text={`${t('productDetails.sku')} · ${sku}`} label={t('productDetails.copySku')}>
              <Copy size={15} aria-hidden="true" />
            </CopyButton>
          </div>
          {description && <p className="item__description">{description}</p>}
          <Measurements product={product} />
          <Purchase product={product} onAdded={() => setAdded(true)} />
          {copy.reassurance && <p className="item__assurance ds-muted">{copy.reassurance}</p>}
          <ProductTools product={product} />
          <MoreInformation product={product} />
        </section>
      </div>
      {(copy.about_title || copy.philosophy || copy.story_title) && (
        <section className="item__story ds-section">
          <p className="ds-kicker">{copy.about_title ?? t('productDetails.about')}</p>
          <h2 className="ds-heading">{copy.story_title}</h2>
          <p>{copy.philosophy}</p>
        </section>
      )}
      {added && <Added product={product} dismiss={() => setAdded(false)} />}
    </main>
  )
}
