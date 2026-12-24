import { Minus, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import './quantity.css'

export default function Quantity({ value, disabled, onChange }) {
  const { t } = useTranslation()
  return (
    <div className="item-quantity" role="group" aria-label={t('cartPage.qtyLine', { count: value })}>
      <button type="button" className="ds-icon ds-hit" disabled={disabled || value <= 1}
        aria-label={t('cartPage.decreaseQuantity')} onClick={() => onChange(value - 1)}>
        <Minus size={16} aria-hidden="true" />
      </button>
      <output><span key={value} className="ds-swap">{value}</span></output>
      <button type="button" className="ds-icon ds-hit" disabled={disabled || value >= 999}
        aria-label={t('cartPage.increaseQuantity')} onClick={() => onChange(value + 1)}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
