import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Expand, ZoomIn, ZoomOut } from 'lucide-react'
import Dialog from '../../components/Dialog/Dialog.jsx'
import ProductImage from '../../components/ProductCard/ProductImage.jsx'
import Slider from '../../components/Slider/Slider.jsx'
import { galleryImages } from './productDetails.js'

function Magnifier({ image, name, dismiss }) {
  const { t } = useTranslation()
  const [magnified, setMagnified] = useState(false)
  const pane = useRef(null)
  useEffect(() => {
    const el = pane.current
    if (magnified) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
    } else el.scrollTo(0, 0)
  }, [magnified])

  return (
    <Dialog className="magnifier" label={t('productDetails.zoom')} onDismiss={dismiss}>
      <button className="ds-icon ds-hit magnifier__control" type="button"
        aria-label={t('productDetails.zoom')} aria-pressed={magnified}
        onClick={() => setMagnified(!magnified)}>
        {magnified ? <ZoomOut size={23} /> : <ZoomIn size={23} />}
      </button>
      <div className="magnifier__pane" ref={pane} data-zoom={magnified} tabIndex={0}
        role="region" aria-label={name}>
        <ProductImage src={image.url} alt={image.alt || name} eager />
      </div>
    </Dialog>
  )
}

export default function Gallery({ product }) {
  const { t } = useTranslation()
  const [index, setIndex] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [failed, setFailed] = useState([])
  const images = galleryImages(product).filter((image) => !failed.includes(image.url))
  const current = Math.min(index, Math.max(images.length - 1, 0))
  const active = images[current]
  const copy = product.copy || {}
  const multi = images.length > 1

  return (
    <div className="gallery">
      <div className="gallery__plate">
        {active ? (
          <Slider label={t('productDetails.gallery')} index={current} onIndexChange={setIndex} dots={false}>
            {images.map((image, i) => (
              <button type="button" key={image.url} className="gallery__image"
                aria-label={`${t('productDetails.zoom')} — ${image.alt || product.name}`}
                onClick={() => setZoomed(true)} aria-haspopup="dialog">
                <ProductImage src={image.url} alt={image.alt || product.name} eager={i === current}
                  onFailure={(url) => setFailed((items) => [...items, url])} />
                <span className="gallery__expand"><Expand size={19} aria-hidden="true" /></span>
              </button>
            ))}
          </Slider>
        ) : <ProductImage store={product.store} />}
        {copy.gallery_badge && <span className="gallery__badge">{copy.gallery_badge}</span>}
        {multi && <span key={current} className="gallery__count ds-swap">
          {t('productDetails.imageCount', { current: current + 1, total: images.length })}
        </span>}
      </div>
      {multi && (
        <div className="gallery__thumbs">
          {images.map(({ thumb }, i) => (
            <button key={thumb} type="button" className="ds-hit" onClick={() => setIndex(i)}
              aria-pressed={i === current} aria-label={t('productDetails.showImage', { index: i + 1 })}>
              <ProductImage src={thumb} />
            </button>
          ))}
        </div>
      )}
      {(copy.gallery_note || copy.gallery_caption) && (
        <p className="gallery__caption ds-muted">
          <span>{copy.gallery_note}</span><span>{copy.gallery_caption}</span>
        </p>
      )}
      {zoomed && active && (
        <Magnifier image={active} name={product.name || product.sku} dismiss={() => setZoomed(false)} />
      )}
    </div>
  )
}
