import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, Scan } from 'lucide-react'
import { useProduct } from '../../api/useProduct.js'
import Price from '../../design/Price.jsx'
import Dialog from '../Dialog/Dialog.jsx'
import ProductImage from './ProductImage.jsx'
import Purchase from './Purchase.jsx'
import { productPath } from './productCard.js'
import './productCard.css'

function Preview({ item, onDismiss }) {
  const { t } = useTranslation()
  const { status, product, retry } = useProduct(item.sku)
  return (
    <Dialog className="preview" label={`${t('edition.preview')}: ${item.name}`} onDismiss={onDismiss}>
      <div className="preview__photo">
        <ProductImage src={product?.image || item.image} store={item.store} eager />
      </div>
      <div className="preview__info">
        <p className="ds-kicker">{item.category?.name}</p>
        <h2 className="ds-heading">{item.name}</h2>
        {status === 'loading' && <p role="status">{t('productDetails.loading')}</p>}
        {status === 'missing' && <p role="alert">{t('productDetails.notFound')}</p>}
        {status === 'error' && (
          <p role="alert">{t('productDetails.loadError')}{' '}
            <button className="ds-link ds-hit" type="button" onClick={retry}>{t('productDetails.retry')}</button>
          </p>
        )}
        {product && (
          <>
            <Price value={product.price} />
            {product.description && <p className="ds-muted">{product.description}</p>}
            <Purchase product={product} />
          </>
        )}
        <Link className="ds-link ds-hit" to={productPath(item.sku)}>
          {t('productCard.details')} <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </Dialog>
  )
}

export default function ProductCard({ product }) {
  const { t } = useTranslation()
  const [preview, setPreview] = useState(false)
  const { name, image, store, category, price, sku } = product
  return (
    <article className="piece" data-brand={store} aria-label={name || sku}>
      <Link className="piece__link" to={productPath(sku)}>
        <div className="piece__photo">
          <ProductImage src={image} store={store} />
        </div>
        <p className="piece__category">{category?.name}</p>
        <h3>{name || sku}</h3>
      </Link>
      <button type="button" className="piece__preview ds-icon ds-hit"
        aria-label={`${t('edition.preview')}: ${name || sku}`} title={t('edition.preview')}
        aria-haspopup="dialog" onClick={() => setPreview(true)}>
        <Scan size={20} aria-hidden="true" />
      </button>
      <Price value={price} />
      <Purchase product={product} compact />
      {preview && <Preview item={product} onDismiss={() => setPreview(false)} />}
    </article>
  )
}
