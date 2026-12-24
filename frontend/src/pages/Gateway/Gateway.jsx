import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { api } from '../../api/client.js'
import ThreadMark from '../../design/ThreadMark.jsx'
import { collectionLink } from '../../components/Header/header.js'
import { STORE_LINKS } from './gateway.js'
import './gateway.css'

// The same curve cuts the image and guides the stitch. Its midpoint meets
// the monogram at 12% of the overscanned frame, in either orientation.
const vertical = 'M.1 0 C.23 .35 .01 .65 .14 1'
const horizontal = 'M0 .1 C.35 .23 .65 .01 1 .14'

function Seam() {
  return (
    <>
      <svg className="gate__seam" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <clipPath id="edge-portrait" clipPathUnits="objectBoundingBox">
            <path d={`${horizontal} V1 H0 Z`} />
          </clipPath>
          <clipPath id="edge-landscape" clipPathUnits="objectBoundingBox">
            <path d={`${vertical} H1 V0 Z`} />
          </clipPath>
        </defs>
        <path className="gate__vertical" d={vertical} />
        <path className="gate__vertical" d={vertical} transform="translate(.009 0)" strokeDasharray="4 6" />
        <path className="gate__horizontal" d={horizontal} />
        <path className="gate__horizontal" d={horizontal} transform="translate(0 .013)" strokeDasharray="4 6" />
      </svg>
      <span className="gate__seal" aria-hidden="true"><ThreadMark /></span>
    </>
  )
}

function Welcome() {
  const { i18n } = useTranslation()
  const [hero, setHero] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    setHero(null)
    api.get('/api/content/home-blocks/', { signal: controller.signal })
      .then(({ data }) => {
        const rows = Array.isArray(data) ? data : data?.results || []
        if (!controller.signal.aborted) setHero(rows.find(({ slot }) => slot === 'hero'))
      })
      .catch(() => {
        // The CMS welcome slot is optional, independent of either store link.
        if (!controller.signal.aborted) setHero(null)
      })
    return () => controller.abort()
  }, [i18n.language])
  if (!hero?.title && !hero?.text) return null
  return (
    <aside className="gate-welcome ds-wrap ds-section">
      {hero.title && <h2 className="ds-heading">{hero.title}</h2>}
      {hero.text && <p>{hero.text}</p>}
    </aside>
  )
}

export default function Gateway() {
  const { t } = useTranslation()
  return (
    <main>
      <h1 className="sr-only">{t('brand')} — {t('stores.choose')}</h1>
      <div className="gate">
        {STORE_LINKS.map(({ store, image, name }, index) => (
          <Link key={store} to={`/${store}`} className={`gate__entry gate__entry--${store}`}>
            <span className="gate__frame">
              <img src={image} alt="" fetchPriority="high" />
            </span>
            <span className="gate__copy">
              <span className="gate__overline ds-kicker">
                <span aria-hidden="true">0{index + 1}</span>
                {t(`edition.${store}For`)}
              </span>
              <span className="gate__title" lang="en">{name}</span>
              <span className="gate__enter">
                {t('edition.enter')} <ArrowRight aria-hidden="true" size={23} />
              </span>
            </span>
          </Link>
        ))}
        <Seam />
      </div>
      <Welcome />
      <nav className="gate-index ds-wrap" aria-label={t('edition.sections')}>
        {STORE_LINKS.map(({ store, categories }) => (
          <div key={store}>
            <Link to={`/${store}`} className="ds-kicker">{t(`stores.${store}`)}</Link>
            {t(`gateway.${store}Categories`).split(' · ').map((label, index) => {
              const category = categories[index]
              return (
                <Link key={label} to={collectionLink(store, category ? { category } : {})}>
                  {label} <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )
            })}
          </div>
        ))}
      </nav>
    </main>
  )
}
