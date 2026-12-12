import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { api } from '../../api/client.js'
import { STORE_LINKS } from './gateway.js'
import Motifs from '../../design/Motifs.jsx'
import '../../design/controls.css'
import './gateway.css'

const CATEGORY_TARGETS = {
  textile: ['textile-home', 'textile-fabrics', ''],
  baby: ['baby-care', 'baby-newborn', 'baby-bedding', ''],
}

const STORY_DETAILS = {
  '/textile': {
    kind: 'textile',
    mark: '/brand/ventum-textile.jpg',
    caption: 'gateway.textileCaption',
    designation: 'gateway.textileType',
    title: 'gateway.textileTitle',
    description: 'gateway.textileDescription',
    action: 'gateway.textileAction',
    categories: 'gateway.textileCategories',
  },
  '/baby': {
    kind: 'baby',
    mark: '/brand/ventum-baby.jpg',
    caption: 'gateway.babyCaption',
    designation: 'gateway.babyType',
    title: 'gateway.babyTitle',
    description: 'gateway.babyDescription',
    action: 'gateway.babyAction',
    categories: 'gateway.babyCategories',
  },
}

function HomeBlock({ hero }) {
  if (!hero?.title && !hero?.text) return null

  return (
    <aside className="gateway-home-block" aria-live="polite">
      {hero.title ? <strong>{hero.title}</strong> : null}
      {hero.text ? <span>{hero.text}</span> : null}
    </aside>
  )
}

function StoryPanel({ store, t }) {
  const story = STORY_DETAILS[store.to]
  const categories = t(story.categories).split(' · ')
  const targets = CATEGORY_TARGETS[story.kind]

  return (
    <section
      className={`gateway-panel gateway-panel--${story.kind}`}
      data-brand={story.kind}
      aria-labelledby={`gateway-${story.kind}-title`}
    >
      <Motifs theme={story.kind} layout="panel" />
      <Link
        className="gateway-panel__cover"
        to={store.to}
        tabIndex={-1}
        aria-hidden="true"
      />

      <div className="gateway-panel__top">
        <span className="gateway-panel__kicker">
          Ventum {t(story.designation)}
        </span>
        <span className="gateway-panel__tag">{t(story.caption)}</span>
      </div>

      <div className="gateway-panel__copy">
        <p className="gateway-panel__mark">
          <strong>VENTUM</strong>
          <span>{t(story.designation)}</span>
        </p>
        <h2 id={`gateway-${story.kind}-title`}>{t(story.title)}</h2>
        <p className="gateway-panel__description">{t(story.description)}</p>
        <Link className="gateway-panel__action ds-btn ds-btn--card" to={store.to}>
          {t(story.action)}
        </Link>
      </div>

      <div className="gateway-panel__frame">
        <img className="gateway-panel__photo" src={story.mark} alt="" />
      </div>

      <ul className="gateway-panel__categories" aria-label={t(story.caption)}>
        {categories.map((label, index) => {
          const slug = targets[index] || ''
          const to = slug
            ? `${store.to}?category=${encodeURIComponent(slug)}`
            : store.to

          return (
            <li key={`${story.kind}-${index}`}>
              <Link to={to}>{label}</Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Gateway() {
  const { t, i18n } = useTranslation()
  const [hero, setHero] = useState(null)

  useEffect(() => {
    let active = true

    api
      .get('/api/content/home-blocks/')
      .then(({ data }) => {
        if (!active) return
        const blocks = Array.isArray(data) ? data : []
        setHero(blocks.find((block) => block.slot === 'hero') ?? null)
      })
      .catch((error) => {
        if (active) console.error('Unable to load Gateway welcome content.', error)
      })

    return () => {
      active = false
    }
  }, [i18n.language, i18n.resolvedLanguage])

  return (
    <main className="gateway-page">
      <HomeBlock hero={hero} />

      {STORE_LINKS.map((store) => (
        <StoryPanel key={store.to} store={store} t={t} />
      ))}
    </main>
  )
}
