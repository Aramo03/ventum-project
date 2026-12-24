import { useTranslation } from 'react-i18next'
import Price from '../../design/Price.jsx'
import { formatOrderDateTime } from '../../pages/Account/account.js'
import { isPaidStatus } from '../../pages/Checkout/checkout.js'
import './orderSlip.css'

export function OrderStatus({ status }) {
  const { t } = useTranslation()
  const key = isPaidStatus(status) ? 'account.orderPaid'
    : status === 'cancelled' ? 'account.orderCancelled'
      : status === 'pending' ? 'account.orderPending' : 'checkout.notPaidYet'
  return <span className="order-status" data-status={status}>{t(key)}</span>
}

export default function OrderSlip({ order }) {
  const { t, i18n } = useTranslation()
  const date = (value) => formatOrderDateTime(value, i18n.resolvedLanguage)
  return (
    <div className="order-slip">
      {order.created_at && <p>{t('account.placed', { date: date(order.created_at) })}</p>}
      {isPaidStatus(order.status) && order.paid_at && <p>{t('account.paidOn', { date: date(order.paid_at) })}</p>}
      {['card', 'cash'].includes(order.payment) && (
        <p>{t('account.paymentMethod')}: {t(`cartPage.${order.payment}Title`)}</p>
      )}
      <ul>
        {order.items?.map(({ sku, name, qty, line_total: total }) => (
          <li key={sku}>
            <span>
              <strong>{name || sku}</strong>
              <small>{sku} · {t('account.lineQty', { count: qty })}</small>
            </span>
            <Price value={total} />
          </li>
        ))}
      </ul>
      <div className="order-slip__total">
        {t('checkout.amountLabel')} <Price value={order.amount} />
      </div>
    </div>
  )
}
