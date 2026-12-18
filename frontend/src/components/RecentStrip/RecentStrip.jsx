import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { RECENT_EVENT, readRecentViews } from '../../design/recentViews.js'
import './recentStrip.css'

export default function RecentStrip({ titleKey = 'account.recentStripTitle' }) {
  const { t } = useTranslation()
  const [items, setItems] = useState(() => readRecentViews())

  useEffect(() => {
    const sync = () => setItems(readRecentViews())
    window.addEventListener(RECENT_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(RECENT_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  if (items.length === 0) return null

  return (
    <section className="recent-strip" aria-labelledby="recent-strip-title">
      <h2 id="recent-strip-title">{t(titleKey)}</h2>
      <ul className="recent-strip__row">
        {items.map((item) => (
          <li key={item.sku}>
            <Link className="recent-strip__card" to={`/product/${encodeURIComponent(item.sku)}`}>
              <span className="recent-strip__media">
                {item.image ? <img src={item.image} alt="" /> : <span className="recent-strip__placeholder" />}
              </span>
              <strong>{item.name}</strong>
              <span>{item.price}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
