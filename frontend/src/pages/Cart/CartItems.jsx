import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import Price from '../../design/Price.jsx'
import ProductImage from '../../components/ProductCard/ProductImage.jsx'
import Quantity from '../../components/ProductCard/Quantity.jsx'
import { productPath } from '../../components/ProductCard/productCard.js'
import { fetchCartItemImage } from './cart.js'

function Line({ item, disabled, onChange }) {
  const { t } = useTranslation()
  const [image, setImage] = useState('')
  const { sku, name, qty, store, price, line_total: total } = item
  useEffect(() => {
    let current = true
    fetchCartItemImage(sku)
      .then((src) => { if (current) setImage(src) })
      .catch(() => { if (current) setImage('') })
    return () => { current = false }
  }, [sku])

  return (
    <li className="bag-line">
      <Link className="bag-line__photo" to={productPath(sku)} aria-label={name || sku}>
        <ProductImage src={image} />
      </Link>
      <div className="bag-line__info">
        <span className="ds-kicker">{t(`stores.${store}`)}</span>
        <Link className="bag-line__name" to={productPath(sku)}>{name || sku}</Link>
        <p>{t('cartPage.sku')} · {sku}</p>
        <p>{t('cartPage.price')}: <Price value={price} /></p>
      </div>
      <div className="bag-line__edit">
        <Quantity value={qty} disabled={disabled} onChange={(value) => onChange(sku, value)} />
        <button className="ds-hit" type="button" disabled={disabled} aria-label={`${t('cartPage.remove')}: ${name || sku}`}
          onClick={() => onChange(sku, 0)}>
          <Trash2 size={16} aria-hidden="true" /> <span>{t('cartPage.remove')}</span>
        </button>
      </div>
      <div className="bag-line__amount ds-swap" key={total}>
        <span className="sr-only">{t('cartPage.subtotal')}</span>
        <Price value={total} />
      </div>
    </li>
  )
}

export default function CartItems({ items, disabled, onChange }) {
  const { t } = useTranslation()
  return (
    <ul className="bag-items" aria-label={t('cart')}>
      {items.map((item) => <Line key={item.sku} item={item} disabled={disabled} onChange={onChange} />)}
    </ul>
  )
}
