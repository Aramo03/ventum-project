import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import Collection from '../../components/Collection/Collection.jsx'
import { useStorefront } from '../../components/Collection/collection.js'
import { collectionLink } from '../../components/Header/header.js'
import { productPath } from '../../components/ProductCard/productCard.js'
import ProductImage from '../../components/ProductCard/ProductImage.jsx'
import Slider from '../../components/Slider/Slider.jsx'
import Wholesale from '../../components/Wholesale/Wholesale.jsx'
import ThreadMark from '../../design/ThreadMark.jsx'
import Price from '../../design/Price.jsx'
import './textile.css'

function Loom() {
  const { t } = useTranslation()
  return (
    <section className="loom" aria-labelledby="loom-title">
      <img className="loom__ground" src="/editorial/gauze.webp" alt="" />
      <div className="loom__portrait">
        <img src="/editorial/chair.webp" alt="" fetchPriority="high" />
      </div>
      <div className="loom__copy">
        <p className="loom__folio ds-kicker">01 <span /> {t('edition.textileFor')}</p>
        <h1 className="loom__title" id="loom-title" lang="en">
          <span className="sr-only">Ventum </span>Textile
        </h1>
        <p className="loom__lead">{t('edition.textileLead')}</p>
        <Link className="loom__action ds-btn" to={collectionLink('textile')}>
          {t('edition.browse')} <ArrowDownRight size={20} aria-hidden="true" />
        </Link>
      </div>
      <div className="loom__hem" aria-hidden="true"><ThreadMark /></div>
    </section>
  )
}

function MaterialStudy({ products }) {
  const { t } = useTranslation()
  const pieces = products.slice(0, 6)
  return (
    <section id="brand-story" className="material-study" aria-labelledby="study-title">
      <div className="material-study__spread ds-wrap ds-section">
        <div className="material-study__macro">
          <img className="ds-drift" src="/editorial/gauze.webp" alt="" loading="lazy" />
        </div>
        <div className="material-study__copy">
          <p className="ds-kicker">{t('stores.textile')}</p>
          <h2 className="ds-title" id="study-title">{t('edition.textileNote')}</h2>
          <p>{t('edition.textileBody')}</p>
          <p className="ds-muted">{t('edition.guideNote')} {t('textile.story.care')}</p>
          {pieces.length > 0 && (
            <Slider className="material-study__rail" label={t('edition.collection')} controls="bar">
              {pieces.map((piece) => (
                <Link className="material-study__piece" to={productPath(piece.sku)} key={piece.sku}>
                  <span><ProductImage src={piece.image} /></span>
                  <span>{piece.name || piece.sku}<Price value={piece.price} /></span>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </Link>
              ))}
            </Slider>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Textile() {
  const catalog = useStorefront('textile')
  return (
    <main className="textile-page" data-brand="textile">
      <Loom />
      <Collection catalog={catalog} />
      <MaterialStudy products={catalog.products} />
      <Wholesale brand="textile" />
    </main>
  )
}
