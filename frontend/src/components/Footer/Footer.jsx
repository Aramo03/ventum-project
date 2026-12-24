import { useId, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, ArrowRight, Phone } from 'lucide-react'
import { api } from '../../api/client.js'
import ThreadMark from '../../design/ThreadMark.jsx'
import { LANGUAGES, PHONE } from '../Header/header.js'
import { NEWSLETTER_STATES as state, isValidEmail, resolveBrandName, resolveFooterVariant } from './footer.js'
import './footer.css'

function Newsletter({ store }) {
  const { t } = useTranslation()
  const id = useId()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState(state.IDLE)
  const busy = status === state.LOADING || status === state.DISABLED
  const message = {
    [state.INVALID]: 'footer.newsletterInvalid',
    [state.ERROR]: 'footer.submitError',
    [state.SUCCESS]: 'footer.newsletterSuccess',
    [state.ALREADY]: 'footer.newsletterAlready',
  }[status]

  async function subscribe(event) {
    event.preventDefault()
    if (busy) return
    if (!isValidEmail(email)) return setStatus(state.INVALID)
    setStatus(state.LOADING)
    try {
      await api.post('/api/leads/newsletter/', { email: email.trim(), store })
      setStatus(state.SUCCESS)
      setEmail('')
    } catch (error) {
      const messages = error.response?.data?.email
      const duplicate = Array.isArray(messages) && messages.some((item) => /already (subscribed|exists)/i.test(item))
      setStatus(duplicate ? state.ALREADY : state.ERROR)
    }
  }

  return (
    <form className="newsletter" data-state={status} onSubmit={subscribe} aria-busy={busy} noValidate>
      <label className="ds-heading" htmlFor={id}>{t('footer.newsletterTitle')}</label>
      <p>{t('footer.newsletterHint')}</p>
      <div className="newsletter__line">
        <input
          type="email" name="email" id={id} required autoComplete="email"
          placeholder={t('footer.newsletterPlaceholder')}
          disabled={busy} value={email} aria-invalid={status === state.INVALID}
          aria-describedby={message ? `${id}-message` : undefined}
          onChange={(event) => { setEmail(event.target.value); setStatus(state.IDLE) }}
        />
        <button className="ds-hit" type="submit" disabled={busy}
          aria-label={busy ? t('common.loading') : t('footer.newsletterSubmit')}>
          {busy ? <span className="ds-btn__spinner" /> : <ArrowRight size={25} aria-hidden="true" />}
        </button>
      </div>
      {message && (
        <p className="ds-result" id={`${id}-message`} role={status === state.SUCCESS || status === state.ALREADY ? 'status' : 'alert'}>
          {t(message)}
        </p>
      )}
    </form>
  )
}

export default function Footer({ shop }) {
  const { pathname, hash } = useLocation()
  const { t, i18n } = useTranslation()
  const variant = resolveFooterVariant(pathname, shop)
  const name = resolveBrandName(shop)
  const contact = `tel:${PHONE.replaceAll(' ', '')}`
  const showContact = hash === '#privacy-policy' || hash === '#terms-of-service'

  return (
    <footer className={`colophon colophon--${variant}`}>
      <div className="ds-wrap">
        {variant === 'store' && (
          <div className="colophon__main">
            <Link className="colophon__logo" to="/">
              <ThreadMark />
              <span>{name}</span>
            </Link>
            <nav aria-label={t('footer.navigation')}>
              <Link to={`/${shop}#${shop}-collection`}>{t('allProducts')}</Link>
              <Link to={`/${shop}#brand-story`}>{t('ourStory')}</Link>
              <Link to={`/${shop}#wholesale`}>{t('wholesale')}</Link>
              <Link to={shop === 'textile' ? '/baby' : '/textile'}>
                {shop === 'textile' ? t('stores.baby') : t('stores.textile')}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </nav>
            <Newsletter key={shop} store={shop} />
          </div>
        )}
        <div className="colophon__line">
          <span>© {new Date().getFullYear()} {name}</span>
          {variant !== 'compact' && (
            <div className="colophon__links">
              <a href="#privacy-policy">{t('footer.privacy')}</a>
              <a href="#terms-of-service">{t('footer.terms')}</a>
            </div>
          )}
          <a className="colophon__phone" href={contact}><Phone size={15} aria-hidden="true" />{PHONE}</a>
          <div className="colophon__languages" role="group" aria-label={t('nav.language')}>
            {LANGUAGES.map(({ code, label, name }) => (
              <button type="button" key={code} lang={code === 'am' ? 'hy' : code}
                aria-label={name} aria-pressed={code === i18n.resolvedLanguage}
                onClick={() => i18n.changeLanguage(code)}>{label}</button>
            ))}
          </div>
        </div>
        {showContact && (
          <p className="colophon__legal ds-result" id={hash.slice(1)}>
            {t('nav.legalContact')} <a href={contact}>{PHONE}</a>
          </p>
        )}
      </div>
    </footer>
  )
}
