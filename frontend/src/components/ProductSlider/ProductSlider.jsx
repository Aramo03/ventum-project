
import { useEffect, useState } from 'react'
import ProductCard from '../ProductCard/ProductCard'
import './productSlider.css'

export default function ProductSlider({
  products = [],
  brand = 'textile',
  speed = 3500,
}) {
  const validProducts = products.filter(Boolean)
  const [page, setPage] = useState(0)
  const [paused, setPaused] = useState(false)

  const pageCount = Math.ceil(validProducts.length / 4)

  useEffect(() => {
    setPage(0)
  }, [products])

  useEffect(() => {
    if (paused || pageCount <= 1) return

    const interval = window.setInterval(() => {
      setPage((current) => (current + 1) % pageCount)
    }, speed)

    return () => window.clearInterval(interval)
  }, [paused, pageCount, speed])

  if (!validProducts.length) return null

  const visibleProducts = validProducts.slice(
    page * 4,
    page * 4 + 4
  )

  return (
    <section
      className="product-slider"
      data-brand={brand}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false)
        }
      }}
    >
      <div className="product-slider__track">
        {visibleProducts.map((product, index) => (
          <div
            className="product-slider__item"
            key={product.sku || product.id || index}
          >
            <ProductCard
              product={product}
              brand={brand}
            />
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="product-slider__dots">
          {Array.from({ length: pageCount }).map((_, index) => (
            <button
              key={index}
              type="button"
              className={`product-slider__dot ${
                page === index ? 'is-active' : ''
              }`}
              aria-label={`Show products ${index * 4 + 1} to ${Math.min(
                (index + 1) * 4,
                validProducts.length
              )}`}
              aria-current={page === index ? 'true' : undefined}
              onClick={() => setPage(index)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
