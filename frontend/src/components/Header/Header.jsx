import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight, ChevronDown, Search, ShoppingBag, UserRound } from 'lucide-react'
import Dialog from '../Dialog/Dialog.jsx'
import { useCartSnapshot } from '../../store/CartSnapshot.jsx'
import SearchPanel from './SearchPanel.jsx'
import { collectionLink, LANGUAGES, PHONE, useMenuCategories } from './header.js'
import './header.css'

function LanguagePicker() {
  const { t, i18n } = useTranslation()
  const active = LANGUAGES.find(({ code }) => code === i18n.resolvedLanguage) || LANGUAGES[0]
  return (
    <label className="mast-language">
      <span key={active.code} className="ds-swap" aria-hidden="true">{active.label}</span>
      <ChevronDown size={14} aria-hidden="true" />
      <select
        aria-label={t('nav.language')}
        value={active.code}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
      >
        {LANGUAGES.map(({ code, name }) => (
          <option key={code} value={code} lang={code === 'am' ? 'hy' : code}>{name}</option>
        ))}
      </select>
    </label>
  )
}

function ShopIndex({ store, onDismiss }) {
  const { t } = useTranslation()
  const { pathname, search } = useLocation()
  const q = pathname === `/${store}` && new URLSearchParams(search).get('q')
  const categories = useMenuCategories(store)

  return (
    <section className="mast-index__shop" data-brand={store}>
      <Link className="ds-heading" to={`/${store}`} onClick={onDismiss}>
        {t(`stores.${store}`)} <ArrowUpRight aria-hidden="true" size={22} />
      </Link>
      <Link to={collectionLink(store)} onClick={onDismiss}>{t('allProducts')}</Link>
      {categories?.map(({ slug, name }) => (
        <Link
          key={slug}
          to={collectionLink(store, { category: slug, ...(q ? { q } : {}) })}
          onClick={onDismiss}
        >
          {name}
        </Link>
      ))}
      <Link to={`/${store}#brand-story`} onClick={onDismiss}>{t('ourStory')}</Link>
      {store === 'baby' && <Link to="/baby#care-guide" onClick={onDismiss}>{t('baby.care.eyebrow')}</Link>}
      <Link to={`/${store}#wholesale`} onClick={onDismiss}>{t('wholesale')}</Link>
    </section>
  )
}

function Menu({ shop, onDismiss }) {
  const { t } = useTranslation()
  const stores = shop === 'baby' ? ['baby', 'textile'] : ['textile', 'baby']
  return (
    <Dialog label={t('nav.menu')} className="mast-drawer" onDismiss={onDismiss}>
      <div className="mast-drawer__top">
        <Link className="ds-kicker" to="/" onClick={onDismiss}>{t('nav.home')}</Link>
        <LanguagePicker />
      </div>
      <nav className="mast-index" aria-label={t('footer.navigation')}>
        {stores.map((store) => <ShopIndex store={store} key={store} onDismiss={onDismiss} />)}
      </nav>
      <div className="mast-drawer__bottom">
        <Link to="/account" onClick={onDismiss}>{t('accountLink')}</Link>
        <Link to="/cart" onClick={onDismiss}>{t('cart')}</Link>
        <a href={`tel:${PHONE.replaceAll(' ', '')}`}>{PHONE}</a>
      </div>
    </Dialog>
  )
}

export default function Header({ shop }) {
  const { t } = useTranslation()
  const { cart } = useCartSnapshot()
  const { key, pathname } = useLocation()
  const [panel, setPanel] = useState(null)
  const close = () => setPanel(null)
  const count = cart?.count

  useEffect(() => setPanel(null), [key])

  return (
    <header className="mast">
      <div className="mast__row">
        <div className="mast__tools">
          <button
            type="button"
            className="mast__tool ds-hit"
            aria-label={t('nav.menu')}
            aria-haspopup="dialog"
            aria-expanded={panel === 'menu'}
            onClick={() => setPanel('menu')}
          >
            <svg width="23" height="20" viewBox="0 0 23 20" aria-hidden="true">
              <path d="M1 6.5h21M1 13.5h16" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span>{t('nav.menu')}</span>
          </button>
          <button
            className="mast__tool ds-hit"
            type="button"
            aria-label={t('nav.search')}
            aria-haspopup="dialog"
            aria-expanded={panel === 'search'}
            onClick={() => setPanel('search')}
          >
            <Search size={21} aria-hidden="true" />
            <span>{t('nav.search')}</span>
          </button>
          {shop && (
            <nav className="mast__stores" aria-label={t('stores.choose')}>
              {['textile', 'baby'].map((store) => (
                <Link key={store} to={`/${store}`} aria-current={shop === store ? 'true' : undefined}>
                  {t(`nav.${store}`)}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <Link className="mast__brand" to="/" aria-label={t('brand')}>Ventum</Link>

        <div className="mast__tools mast__tools--end">
          <LanguagePicker />
          <Link className="mast__tool ds-hit" to="/account" aria-label={t('accountLink')}
            aria-current={pathname === '/account' ? 'page' : undefined}>
            <UserRound size={21} aria-hidden="true" />
          </Link>
          <Link className="mast__tool ds-hit" to="/cart" aria-label={`${t('cart')} ${count ?? ''}`}
            aria-current={pathname === '/cart' ? 'page' : undefined}>
            <ShoppingBag size={21} aria-hidden="true" />
            {count != null && <b className="mast__count ds-swap" key={count}>{count}</b>}
          </Link>
        </div>
      </div>
      {panel === 'menu' && <Menu shop={shop} onDismiss={close} />}
      {panel === 'search' && <SearchPanel shop={shop} onDismiss={close} />}
    </header>
  )
}
