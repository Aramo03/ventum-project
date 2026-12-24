import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import Collection from '../../components/Collection/Collection.jsx'
import { useStorefront } from '../../components/Collection/collection.js'
import { collectionLink } from '../../components/Header/header.js'
import Slider from '../../components/Slider/Slider.jsx'
import Wholesale from '../../components/Wholesale/Wholesale.jsx'
import { careSteps } from './baby.js'
import './baby.css'

function Nest() {
  const { t } = useTranslation()
  return (
    <section className="nest" aria-labelledby="nest-title">
      <div className="nest__spread ds-wrap">
        <div className="nest__window">
          <img src="/editorial/nursery.webp" alt="" fetchPriority="high" />
        </div>
        <div className="nest__name">
          <p className="ds-kicker">02 <span /> {t('edition.babyFor')}</p>
          <h1 id="nest-title" lang="en"><span className="sr-only">Ventum </span>Baby</h1>
          <svg className="nest__stitch" viewBox="0 0 320 104" aria-hidden="true">
            <path d="M2 55C65 94 177 68 168 24C159 -26 81 43 153 71Q208 95 312 13" />
          </svg>
        </div>
        <div className="nest__detail">
          <img src="/editorial/touch.webp" alt="" />
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <path d="M39 5Q37 37 12 39Q37 41 39 73Q41 41 66 39Q41 37 39 5Z" />
            <path d="M64 1Q63 15 53 16Q63 17 64 31Q65 17 75 16Q65 15 64 1Z" />
          </svg>
        </div>
        <div className="nest__invitation">
          <p className="ds-heading">{t('edition.babyLead')}</p>
          <Link className="ds-btn" to={collectionLink('baby')}>
            {t('edition.browse')} <ArrowDown size={18} aria-hidden="true" />
          </Link>
          <Link className="ds-link ds-hit" to="#care-guide">
            {t('baby.care.eyebrow')} <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}

function CareGuide() {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  return (
    <section className="care" id="brand-story" aria-labelledby="baby-story">
      <div className="care__spread ds-wrap ds-section">
        <div className="care__story">
          <div className="care__image">
            <img className="ds-drift" src="/editorial/touch.webp" alt="" loading="lazy" />
          </div>
          <h2 className="ds-heading" id="baby-story">{t('baby.story.title')}</h2>
          <p>{t('baby.story.philosophy')}</p>
        </div>
        <div className="care__book" id="care-guide" tabIndex={-1}>
          <p className="ds-kicker">{t('baby.care.eyebrow')}</p>
          <h2 className="ds-title">{t('baby.care.title')}</h2>
          <p>{t('edition.guideNote')}</p>
          <ol className="care__index">
            {careSteps.map(({ title }, index) => (
              <li key={title}>
                <button className="ds-hit" type="button" aria-current={index === page ? 'step' : undefined}
                  onClick={() => setPage(index)}>
                  <span>0{index + 1}</span> {t(title)}
                </button>
              </li>
            ))}
          </ol>
          <Slider label={t('baby.care.title')} index={page} onIndexChange={setPage} controls="bar" dots={false}>
            {careSteps.map(({ title, body }) => (
              <p key={title} className="care__step ds-heading">{t(body)}</p>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  )
}

export default function Baby() {
  const catalog = useStorefront('baby')
  return (
    <main className="baby-page" data-brand="baby">
      <Nest />
      <Collection catalog={catalog} />
      <CareGuide />
      <Wholesale brand="baby" />
    </main>
  )
}
