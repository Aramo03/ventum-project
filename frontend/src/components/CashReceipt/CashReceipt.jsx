import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { formatOrderDateTime } from '../../pages/Account/account.js'
import { isCashOrder } from './cashReceipt.js'
import './cashReceipt.css'

export default function CashReceipt({
  order,
  draft,
  confirming = false,
  onConfirm,
  onClose,
}) {
  const { t, i18n } = useTranslation()
  const titleId = useId()
  const closeRef = useRef(null)
  const cashOrder = isCashOrder(order)
  const language = i18n.resolvedLanguage || i18n.language
  const checkedAt = draft?.checkedAt || ''
  const checkedLabel = formatOrderDateTime(checkedAt, language)

  useEffect(() => {
    if (!cashOrder) return undefined
    const previous = document.activeElement
    closeRef.current?.focus()

    function onKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [cashOrder, onClose])

  if (!cashOrder) return null

  function handleConfirmReceipt() {
    if (!isCashOrder(order) || checkedAt || confirming) return
    onConfirm()
  }

  return createPortal(
    <div className="cash-checkout-layer" onMouseDown={onClose}>
      <div
        className="cash-checkout"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="cash-checkout__header">
          <h3 id={titleId}>{t('account.cashCheckoutTitle')}</h3>
          <button
            ref={closeRef}
            className="cash-checkout__close"
            type="button"
            onClick={onClose}
            aria-label={t('account.orderClose')}
          >
            ×
          </button>
        </header>

        {checkedAt && (
          <p className="cash-checkout__confirmed" role="status">
            <span className="account-pill account-pill--checked">{t('account.receiptChecked')}</span>
            <time dateTime={checkedAt}>{checkedLabel}</time>
          </p>
        )}

        {!checkedAt && (
          <button
            className="cash-checkout__confirm"
            type="button"
            disabled={confirming}
            onClick={handleConfirmReceipt}
          >
            {t('account.confirmReceipt')}
          </button>
        )}
      </div>
    </div>,
    document.body,
  )
}
