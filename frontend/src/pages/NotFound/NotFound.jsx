import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { HOME_PATH } from './notFound.js'
import ThreadMark from '../../design/ThreadMark.jsx'
import { ArrowUpRight } from 'lucide-react'
import './notFound.css'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <main className="not-found-page ds-section ds-wrap">
      <div className="lost-thread" aria-hidden="true">4<ThreadMark />4</div>
      <section className="ds-message">
        <p className="ds-kicker">404 · {t('pages.notFoundEyebrow')}</p>
        <h1 className="ds-title">{t('pages.notFound')}</h1>
        <Link className="ds-btn" to={HOME_PATH}>
          {t('pages.goHome')} <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <nav className="ds-actions" aria-label={t('stores.choose')}>
          <Link className="ds-link ds-hit" to="/textile">{t('stores.textile')}</Link>
          <Link className="ds-link ds-hit" to="/baby">{t('stores.baby')}</Link>
        </nav>
      </section>
    </main>
  )
}
