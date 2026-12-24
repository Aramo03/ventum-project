import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Banknote, CreditCard, Store, Truck } from 'lucide-react'
import Price from '../../design/Price.jsx'
import { PHONE } from '../../components/Header/header.js'
import { checkout, checkoutPayload, initialPayment, notifyCartUpdated, rememberPayment, submitPaymentForm } from './cart.js'

const contact = [
  { name: 'firstName', autoComplete: 'given-name' },
  { name: 'lastName', autoComplete: 'family-name' },
  { name: 'phone', autoComplete: 'tel', type: 'tel' },
  { name: 'email', autoComplete: 'email', type: 'email' },
]
const address = [
  { name: 'address', autoComplete: 'street-address' },
  { name: 'apartmentPhone', autoComplete: 'tel-local', type: 'tel', optional: true },
  { name: 'city', autoComplete: 'address-level2' },
  { name: 'postalCode', autoComplete: 'postal-code' },
]

function validField({ name, optional }, values) {
  if (optional) return true
  const value = values[name]?.trim()
  return !!value && (name !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
}

function Fields({ fields, values, setValues }) {
  const { t } = useTranslation()
  const [touched, setTouched] = useState({})
  return (
    <div className="checkout-fields">
      {fields.map((field) => {
        const { name, optional, type, autoComplete } = field
        const invalid = touched[name] && !validField(field, values)
        return (
          <label key={name} className="ds-label">
            <span>{t(`cartPage.${name}`)}{!optional && ' *'}</span>
            <input
              className="ds-input"
              type={type || 'text'} name={name} autoComplete={autoComplete}
              value={values[name] || ''} required={!optional}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })}
              onBlur={() => setTouched({ ...touched, [name]: true })}
              aria-invalid={invalid || undefined}
            />
            {invalid && <span className="ds-error">
              {t(name === 'email' ? 'footer.newsletterInvalid' : 'footer.required')}
            </span>}
          </label>
        )
      })}
    </div>
  )
}

function Choice({ name, value, checked, onChange, disabled, icon: Icon, title, detail }) {
  return (
    <label className="checkout-choice">
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} />
      <span>
        <strong><Icon aria-hidden="true" size={20} /> {title}</strong>
        <small>{detail}</small>
      </span>
    </label>
  )
}

export default function CheckoutForm({ cart, disabled, submitting, setSubmitting, onCash, onExpired }) {
  const { t, i18n } = useTranslation()
  const [values, setValues] = useState({})
  const [delivery, setDelivery] = useState('yerevan')
  const [payment, setPayment] = useState(initialPayment)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [failed, setFailed] = useState(false)
  const lock = useRef(false)
  const pickup = delivery === 'pickup'
  const complete = contact.every((field) => validField(field, values))
    && (pickup || address.every((field) => validField(field, values)))
  const eligible = cart.items.length > 0 && complete && acceptedTerms && !disabled

  async function placeOrder(event) {
    event.preventDefault()
    if (lock.current || !eligible) return
    lock.current = true
    setSubmitting(true)
    setFailed(false)
    const payload = checkoutPayload(i18n.resolvedLanguage || i18n.language, payment, delivery)
    try {
      const data = await checkout(payload)
      // A successful order request consumes the server cart, not proof of payment.
      notifyCartUpdated()
      rememberPayment(null)
      if (payload.payment === 'cash') {
        if (data?.payment !== 'cash' || typeof data.bill_no !== 'string' || !data.bill_no) {
          throw new Error('Invalid cash checkout response')
        }
        onCash(data.bill_no)
      } else {
        submitPaymentForm(data?.payment_url, data?.fields)
      }
    } catch (error) {
      if (error.response?.status === 401) onExpired()
      else setFailed(true)
    } finally {
      lock.current = false
      setSubmitting(false)
    }
  }

  return (
    <form className="checkout-layout" onSubmit={placeOrder} aria-busy={submitting}>
      <div className="checkout-data">
        <fieldset disabled={submitting}>
          <legend className="ds-heading">{t('cartPage.contactTitle')}</legend>
          <p className="checkout-data__hint">
            {t('edition.contactNote')} <a href={`tel:${PHONE.replaceAll(' ', '')}`}>{PHONE}</a>
          </p>
          <Fields fields={contact} values={values} setValues={setValues} />
        </fieldset>
        <fieldset disabled={submitting}>
          <legend className="ds-heading">{t('cartPage.fulfillmentTitle')}</legend>
          <div className="checkout-fields">
            <Choice name="delivery" value="yerevan" checked={!pickup} onChange={() => setDelivery('yerevan')}
              icon={Truck} title={t('cartPage.fulfillmentYerevan')} detail={t('cartPage.deliveryTime')} />
            <Choice name="delivery" value="pickup" checked={pickup} onChange={() => {
              setDelivery('pickup')
              setPayment('cash')
            }} icon={Store} title={t('cartPage.fulfillmentPickup')} detail={t('edition.shippingNote')} />
          </div>
          {!pickup && (
            <div className="ds-result"><Fields fields={address} values={values} setValues={setValues} /></div>
          )}
        </fieldset>
        <fieldset disabled={submitting}>
          <legend className="ds-heading">{t('cartPage.paymentTitle')}</legend>
          <div className="checkout-fields">
            <Choice name="payment" value="cash" checked={payment === 'cash'} onChange={() => setPayment('cash')}
              icon={Banknote} title={t('cartPage.cashTitle')} detail={t('cartPage.cashDescription')} />
            <Choice name="payment" value="card" checked={payment === 'card'} disabled={pickup}
              onChange={() => setPayment('card')} icon={CreditCard}
              title={t('cartPage.cardTitle')} detail={t(pickup ? 'edition.shippingNote' : 'cartPage.cardDescription')} />
          </div>
        </fieldset>
      </div>
      <aside className="checkout-summary">
        <h2 className="ds-heading">{t('cartPage.summary')}</h2>
        <p className="checkout-summary__row">
          <span>{t('cartPage.goods')}</span>
          <span>{t('cartPage.qtyLine', { count: cart.count })}</span>
        </p>
        <p className="checkout-summary__row">
          <span>{t('cartPage.paymentTitle')}</span>
          <strong className="ds-swap" key={payment}>{t(`cartPage.${payment}Title`)}</strong>
        </p>
        <p className="checkout-summary__row checkout-summary__total">
          <strong>{t('cartPage.grandTotal')}</strong>
          <span key={cart.total} className="ds-swap"><Price value={cart.total} /></span>
        </p>
        <label className="checkout-summary__terms">
          <input type="checkbox" name="acceptedTerms" required checked={acceptedTerms} disabled={submitting}
            onChange={(event) => setAcceptedTerms(event.target.checked)} />
          <span>{t('cartPage.terms')}</span>
        </label>
        <button className="ds-btn" type="submit" disabled={!eligible} aria-describedby="checkout-hint">
          {submitting ? t('cartPage.processing') : t(payment === 'cash' ? 'cartPage.placeCash' : 'cartPage.pay')}
          <ArrowRight size={19} aria-hidden="true" />
        </button>
        <p id="checkout-hint" className="checkout-summary__hint" aria-live="polite">
          {!complete ? t('cartPage.fillRequiredFields') : !acceptedTerms ? t('cartPage.acceptTermsHint') : ''}
        </p>
        {payment === 'card' && <p className="checkout-summary__hint ds-result">{t('cartPage.cardRedirectHint')}</p>}
        {failed && <p role="alert" className="ds-error ds-result">{t('cartPage.checkoutError')}</p>}
      </aside>
    </form>
  )
}
