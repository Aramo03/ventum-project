import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { confirmCashOrderCheckout } from '../../pages/Cart/cart.js'
import Dialog from '../Dialog/Dialog.jsx'
import { isCashOrder } from './cashReceipt.js'
import './cashReceipt.css'

export default function CashReceipt({ order, onConfirm, onClose }) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!isCashOrder(order) || order.status === 'cancelled') return null

  async function confirm() {
    if (busy) return
    setBusy(true)
    setFailed(false)
    try {
      const result = await confirmCashOrderCheckout(order.bill_no)
      if (isCashOrder(result) && result.bill_no === order.bill_no) onConfirm()
      else setFailed(true)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog label={t('account.cashCheckoutTitle')} className="cash-receipt"
      onDismiss={() => { if (!busy) onClose() }}>
      <p className="ds-kicker">{order.bill_no}</p>
      <h3 className="ds-heading">{t('account.cashCheckoutTitle')}</h3>
      <p>{t('account.cashWarning')}</p>
      {failed && <p className="ds-error ds-result" role="alert">{t('account.cashError')}</p>}
      <div className="ds-actions">
        <button className="ds-btn" type="button" disabled={busy} onClick={confirm}>
          {t(busy ? 'common.loading' : 'account.confirmReceipt')}
        </button>
        <button className="ds-link ds-hit" type="button" disabled={busy} onClick={onClose}>{t('account.cancelKeep')}</button>
      </div>
    </Dialog>
  )
}
